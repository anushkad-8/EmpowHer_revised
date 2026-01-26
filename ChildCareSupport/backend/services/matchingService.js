const ChildcareProvider = require('../models/ChildcareProvider');

class MatchingService {
  // Convert degrees to radians
  toRad(value) {
    return (value * Math.PI) / 180;
  }

  // Haversine distance (km)
  calculateDistance(coord1, coord2) {
    const R = 6371; // Earth radius in km
    const dLat = this.toRad(coord2[1] - coord1[1]);
    const dLon = this.toRad(coord2[0] - coord1[0]);
    const lat1 = this.toRad(coord1[1]);
    const lat2 = this.toRad(coord2[1]);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) *
        Math.sin(dLon / 2) *
        Math.cos(lat1) *
        Math.cos(lat2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  calculateMatchScore(request, provider, userLocation) {
    let score = 0;
    const factors = {};

    /* ---------- LOCATION (30) ---------- */
    const distance = this.calculateDistance(
      userLocation.coordinates,
      provider.location.coordinates
    );
    const maxDistance = request.preferences.location?.maxDistance || 10;

    factors.location = Math.max(0, 30 * (1 - distance / maxDistance));
    score += factors.location;

    /* ---------- TRUST SCORE (25) ---------- */
    factors.trustScore = (provider.trustScore.overall / 100) * 25;
    score += factors.trustScore;

    /* ---------- AGE COMPATIBILITY (15) ---------- */
    const childAge = request.childDetails.age;
    if (
      childAge >= provider.details.ageRange.min &&
      childAge <= provider.details.ageRange.max
    ) {
      factors.ageCompatibility = 15;
    } else {
      factors.ageCompatibility = 0;
    }
    score += factors.ageCompatibility;

    /* ---------- BUDGET (15) ---------- */
    const userBudget = request.preferences.budget;
    const providerPrice = provider.details.priceRange;

    if (
      userBudget &&
      userBudget.max >= providerPrice.min
    ) {
      factors.budget = 15;
    } else {
      factors.budget = 0;
    }
    score += factors.budget;

    /* ---------- RATINGS (10) ---------- */
    factors.ratings = (provider.ratings.average / 5) * 10;
    score += factors.ratings;

    /* ---------- AVAILABILITY (5) ---------- */
    factors.availability = 5; // simplified for now
    score += factors.availability;

    return {
      score: Math.min(100, Math.round(score)),
      factors,
      distance
    };
  }

  async findMatches(request, userLocation, organization) {
    try {
      if (!userLocation?.coordinates) {
        console.warn('⚠️ User location missing');
        return [];
      }

      /* ---------- FETCH PROVIDERS (NO GEO FILTER) ---------- */
      const providers = await ChildcareProvider.find({
        // organization,
        isActive: true
      }).limit(50);

      console.log('Providers fetched:', providers.length);

      const maxDistanceKm =
        request.preferences.location?.maxDistance || 10;

      /* ---------- SCORE + FILTER ---------- */
      const matches = providers
        .map(provider => {
          if (!provider.location?.coordinates) return null;

          const { score, factors, distance } =
            this.calculateMatchScore(request, provider, userLocation);

          if (distance > maxDistanceKm) return null;

          return {
            provider,
            matchScore: score,
            matchFactors: factors,
            distance
          };
        })
        .filter(Boolean)
        .sort((a, b) => b.matchScore - a.matchScore);

      console.log('Matches after scoring:', matches.length);

      return matches;
    } catch (error) {
      console.error('Matching Error:', error);
      throw error;
    }
  }
}

module.exports = new MatchingService();
