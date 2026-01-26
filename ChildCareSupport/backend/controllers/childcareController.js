const ChildcareProvider = require('../models/ChildcareProvider');
const trustScoreService = require('../services/trustScoreService');

// exports.getAllProviders = async (req, res) => {
//   try {
//     const { organization, type, minTrustScore, maxDistance, userLat, userLng } = req.query;

//     let query = { isActive: true };

//     if (organization) {
//       query.organization = organization;
//     }

//     if (type) {
//       query.type = type;
//     }

//     if (minTrustScore) {
//       query['trustScore.overall'] = { $gte: parseInt(minTrustScore) };
//     }

//     let providers;

//     if (maxDistance && userLat && userLng) {
//       // Geo-spatial query
//       providers = await ChildcareProvider.find({
//         ...query,
//         location: {
//           $near: {
//             $geometry: {
//               type: 'Point',
//               coordinates: [parseFloat(userLng), parseFloat(userLat)]
//             },
//             $maxDistance: parseInt(maxDistance) * 1000 // Convert km to meters
//           }
//         }
//       });
//     } else {
//       providers = await ChildcareProvider.find(query).sort({ 'trustScore.overall': -1 });
//     }

//     res.json({
//       success: true,
//       count: providers.length,
//       providers
//     });
//   } catch (error) {
//     console.error('Get providers error:', error);
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

exports.getAllProviders = async (req, res) => {
  try {
    const { organization, type, minTrustScore, maxDistance, userLat, userLng } = req.query;

    let query = { isActive: true };

    if (organization) {
      query.organization = organization;
    }

    if (type) {
      query.type = type;
    }

    if (minTrustScore) {
      query['trustScore.overall'] = { $gte: parseInt(minTrustScore) };
    }

    let providers;

    // Only use geo-spatial query if coordinates are provided
    if (maxDistance && userLat && userLng && !isNaN(userLat) && !isNaN(userLng)) {
      console.log(`Geo query: lat=${userLat}, lng=${userLng}, distance=${maxDistance}km`);
      
      providers = await ChildcareProvider.find({
        ...query,
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(userLng), parseFloat(userLat)]
            },
            $maxDistance: parseInt(maxDistance) * 1000 // Convert km to meters
          }
        }
      });
    } else {
      // Standard query without geo-spatial filtering
      console.log('Standard query (no geo-filtering):', query);
      providers = await ChildcareProvider.find(query).sort({ 'trustScore.overall': -1 });
    }

    console.log(`Found ${providers.length} providers`);

    res.json({
      success: true,
      count: providers.length,
      providers
    });
  } catch (error) {
    console.error('Get providers error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

exports.getProviderById = async (req, res) => {
  try {
    const provider = await ChildcareProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    res.json({
      success: true,
      provider
    });
  } catch (error) {
    console.error('Get provider error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createProvider = async (req, res) => {
  try {
    const providerData = req.body;

    const provider = new ChildcareProvider(providerData);

    // Calculate trust score
    trustScoreService.updateProviderTrustScore(provider);

    await provider.save();

    res.status(201).json({
      success: true,
      provider
    });
  } catch (error) {
    console.error('Create provider error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateProvider = async (req, res) => {
  try {
    const provider = await ChildcareProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    Object.assign(provider, req.body);

    // Recalculate trust score
    trustScoreService.updateProviderTrustScore(provider);

    await provider.save();

    res.json({
      success: true,
      provider
    });
  } catch (error) {
    console.error('Update provider error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const provider = await ChildcareProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    // Add review
    provider.ratings.reviews.push({
      userId: req.userId,
      rating,
      comment,
      date: new Date()
    });

    // Update average rating
    const totalRatings = provider.ratings.reviews.reduce((sum, r) => sum + r.rating, 0);
    provider.ratings.average = totalRatings / provider.ratings.reviews.length;
    provider.ratings.count = provider.ratings.reviews.length;

    // Recalculate trust score
    trustScoreService.updateProviderTrustScore(provider);

    await provider.save();

    res.json({
      success: true,
      provider
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProvidersByLocation = async (req, res) => {
  try {
    const { lng, lat, maxDistance = 10 } = req.query;

    if (!lng || !lat) {
      return res.status(400).json({ message: 'Longitude and latitude are required' });
    }

    const providers = await ChildcareProvider.find({
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(maxDistance) * 1000
        }
      }
    });

    res.json({
      success: true,
      count: providers.length,
      providers
    });
  } catch (error) {
    console.error('Get providers by location error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};