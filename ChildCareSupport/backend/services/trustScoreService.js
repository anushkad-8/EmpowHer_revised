class TrustScoreService {
  calculateTrustScore(provider) {
    const factors = {
      verification: 0,
      experience: 0,
      reviews: 0,
      certifications: 0
    };

    // Verification score (30 points)
    if (provider.verification.isVerified) {
      factors.verification = 70;
      if (provider.verification.backgroundCheck?.completed) {
        factors.verification = 100;
      }
    }

    // Experience score (25 points)
    const years = provider.experience?.years || 0;
    factors.experience = Math.min(100, (years / 10) * 100);

    // Reviews score (25 points)
    if (provider.ratings.count > 0) {
      const ratingScore = (provider.ratings.average / 5) * 100;
      const volumeBonus = Math.min(20, provider.ratings.count * 2);
      factors.reviews = Math.min(100, ratingScore * 0.8 + volumeBonus);
    }

    // Certifications score (20 points)
    const certCount = provider.certifications?.length || 0;
    factors.certifications = Math.min(100, certCount * 25);

    // Calculate weighted overall score
    const overall = Math.round(
      factors.verification * 0.30 +
      factors.experience * 0.25 +
      factors.reviews * 0.25 +
      factors.certifications * 0.20
    );

    return {
      overall,
      factors
    };
  }

  updateProviderTrustScore(provider) {
    const trustScore = this.calculateTrustScore(provider);
    provider.trustScore = trustScore;
    return provider;
  }
}

module.exports = new TrustScoreService();