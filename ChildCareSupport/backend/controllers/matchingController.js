const ChildcareRequest = require('../models/ChildcareRequest');
const Match = require('../models/Match');
const User = require('../models/User');
const matchingService = require('../services/matchingService');
const geminiService = require('../services/geminiService');

// exports.createRequest = async (req, res) => {
//   try {
//     const requestData = {
//       ...req.body,
//       preferences: typeof req.body.preferences === 'string'
//         ? JSON.parse(req.body.preferences)
//         : req.body.preferences,
//       userId: req.userId
//     };

//     const request = new ChildcareRequest(requestData);
//     await request.save();

//     res.status(201).json({
//       success: true,
//       request
//     });
//   } catch (error) {
//     console.error('Create request error:', error);
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

exports.createRequest = async (req, res) => {
  try {
    const requestData = {
      ...req.body,
      userId: req.userId
    };

    // Validate required fields
    if (!requestData.childDetails || !requestData.childDetails.age) {
      return res.status(400).json({ 
        success: false,
        message: 'Child age is required' 
      });
    }

    const request = new ChildcareRequest(requestData);
    await request.save();

    res.status(201).json({
      success: true,
      request
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message,
      details: error.toString()
    });
  }
};

exports.getMatches = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await ChildcareRequest.findById(requestId);
    console.log('--- MATCH DEBUG START ---');
console.log('Request ID:', requestId);
console.log('Request child age:', request.childDetails?.age);
console.log('Request preferences:', JSON.stringify(request.preferences, null, 2));

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check authorization
    if (request.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const user = await User.findById(req.userId);
    console.log('User ID:', req.userId);
console.log('User location:', user?.location);
console.log('User organization:', user?.organization);


    // Find matches
    const matches = await matchingService.findMatches(
      request,
      user.location,
      user.organization
    );

    console.log('Calling findMatches with:');
console.log({
  hasPreferences: !!request.preferences,
  careTypes: request.preferences?.type,
  budget: request.preferences?.budget,
  scheduleDays: request.preferences?.schedule?.days,
});

console.log('Matches returned:', matches.length);

if (matches.length === 0) {
  console.log('⚠️ NO MATCHES FOUND');
} else {
  console.log(
    'Matched providers:',
    matches.map(m => ({
      name: m.provider?.name,
      type: m.provider?.type,
      score: m.matchScore,
    }))
  );
}


    // Get AI analysis if not already done
    if (!request.aiAnalysis || !request.aiAnalysis.generatedAt) {
      try {
        const topProviders = matches.slice(0, 5).map(m => m.provider);
        console.log('Providers sent to Gemini:', topProviders.length);

        const aiAnalysis = await geminiService.analyzeChildcareRequest(request, topProviders);

        // Update request with AI analysis
        request.aiAnalysis = {
          recommendations: aiAnalysis.recommendations.map((rec, index) => ({
            providerId: matches[index]?.provider._id,
            matchScore: rec.matchScore,
            reasons: rec.reasons
          })),
          insights: aiAnalysis.insights,
          generatedAt: new Date()
        };

        await request.save();
      } catch (aiError) {
        console.error('AI Analysis error:', aiError);
        // Continue without AI analysis
      }
    }

    // Create or update Match documents
    for (const match of matches.slice(0, 10)) {
      await Match.findOneAndUpdate(
        {
          requestId: request._id,
          providerId: match.provider._id
        },
        {
          userId: req.userId,
          matchScore: match.matchScore,
          matchFactors: match.matchFactors,
          status: 'suggested'
        },
        { upsert: true, new: true }
      );
    }

    console.log('Returning matches to frontend:', matches.slice(0, 10).length);
console.log('--- MATCH DEBUG END ---');


    res.json({
      success: true,
      request,
      matches: matches.slice(0, 10),
      aiAnalysis: request.aiAnalysis
    });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateMatchStatus = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { status, notes } = req.body;

    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    // Check authorization
    if (match.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    match.status = status;
    if (notes) match.notes = notes;

    if (status === 'contacted') {
      match.contactedAt = new Date();
    }

    if (status === 'accepted' || status === 'rejected') {
      match.decidedAt = new Date();
    }

    await match.save();

    res.json({
      success: true,
      match
    });
  } catch (error) {
    console.error('Update match status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUserRequests = async (req, res) => {
  try {
    const requests = await ChildcareRequest.find({ userId: req.userId })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get user requests error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUserMatches = async (req, res) => {
  try {
    const matches = await Match.find({ userId: req.userId })
      .populate('providerId')
      .populate('requestId')
      .sort({ matchScore: -1 });

    res.json({
      success: true,
      count: matches.length,
      matches
    });
  } catch (error) {
    console.error('Get user matches error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getTrustScoreInsights = async (req, res) => {
  try {
    const { providerId } = req.params;

    const ChildcareProvider = require('../models/ChildcareProvider');
    const provider = await ChildcareProvider.findById(providerId);

    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    const insights = await geminiService.generateTrustScoreInsights(provider);

    res.json({
      success: true,
      insights,
      trustScore: provider.trustScore
    });
  } catch (error) {
    console.error('Get trust score insights error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};