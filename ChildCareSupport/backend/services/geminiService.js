const { getGeminiModel } = require('../config/gemini');

class GeminiService {
  async analyzeChildcareRequest(requestData, providers) {
    try {
      const model = getGeminiModel();
      
      const prompt = `
You are an AI assistant specializing in childcare matching for working mothers. 
Analyze the following childcare request and available providers to generate personalized recommendations.

Request Details:
- Child Age: ${requestData.childDetails.age} years
- Special Needs: ${requestData.childDetails.specialNeeds || 'None'}
- Preferred Care Type: ${requestData.preferences.type?.join(', ') || 'Any'}
- Budget: ₹${requestData.preferences.budget?.min || 0} - ₹${requestData.preferences.budget?.max || 'flexible'}
- Location: Max ${requestData.preferences.location?.maxDistance || 10}km distance
- Schedule: ${requestData.preferences.schedule?.days?.join(', ') || 'Flexible'}
- Urgency: ${requestData.urgency}

Available Providers (top matches):
${providers.map((p, i) => `
${i + 1}. ${p.name}
   - Type: ${p.type}
   - Trust Score: ${p.trustScore.overall}/100
   - Age Range: ${p.details.ageRange.min}-${p.details.ageRange.max} years
   - Price Range: ₹${p.details.priceRange.min}-${p.details.priceRange.max}
   - Rating: ${p.ratings.average}/5 (${p.ratings.count} reviews)
   - Specializations: ${p.details.specializations?.join(', ') || 'General care'}
`).join('\n')}

Please provide:
1. Top 3 recommended providers with specific match scores (0-100)
2. Key reasons for each recommendation
3. Important considerations for the parent
4. Any red flags or concerns to be aware of

Format your response as JSON with this structure:
{
  "recommendations": [
    {
      "providerName": "string",
      "matchScore": number,
      "reasons": ["reason1", "reason2", "reason3"]
    }
  ],
  "insights": "string with overall analysis",
  "considerations": ["consideration1", "consideration2"],
  "concerns": ["concern1", "concern2"]
}
`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return {
        recommendations: [],
        insights: text,
        considerations: [],
        concerns: []
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error('Failed to analyze childcare request');
    }
  }

  async generateTrustScoreInsights(provider) {
    try {
      const model = getGeminiModel();
      
      const prompt = `
Analyze this childcare provider's trust score and provide insights:

Provider: ${provider.name}
Overall Trust Score: ${provider.trustScore.overall}/100
- Verification Score: ${provider.trustScore.factors.verification}/100
- Experience Score: ${provider.trustScore.factors.experience}/100
- Reviews Score: ${provider.trustScore.factors.reviews}/100
- Certifications Score: ${provider.trustScore.factors.certifications}/100

Verification Status: ${provider.verification.isVerified ? 'Verified' : 'Not Verified'}
Background Check: ${provider.verification.backgroundCheck?.completed ? 'Completed' : 'Pending'}
Experience: ${provider.experience?.years || 0} years
Rating: ${provider.ratings.average}/5 (${provider.ratings.count} reviews)
Certifications: ${provider.certifications?.join(', ') || 'None listed'}

Provide a brief, parent-friendly explanation of:
1. What the trust score means
2. Key strengths
3. Areas for consideration
4. Overall recommendation (2-3 sentences)

Keep it concise and reassuring while being honest.
`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API Error:', error);
      return 'Trust score analysis unavailable at this time.';
    }
  }
}

module.exports = new GeminiService();