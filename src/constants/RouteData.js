// Route Data for SAFRA App - Hyderabad Routes with Accurate Distances

// Fare rules for each vehicle type
export const fareRules = {
    "bike_lite": {
        baseFare: 20,
        perKm: 6
    },
    "bike": {
        baseFare: 25,
        perKm: 8
    },
    "auto": {
        baseFare: 30,
        perKm: 12
    },
    "car": {
        baseFare: 50,
        perKm: 18
    }
};

// Route database with pickup, drop, and distance (in km)
const routes = [
    { id: 1, start: "Madhapur", drop: "Hitech City", distanceKm: 3.2 },
    { id: 2, start: "Ameerpet", drop: "Punjagutta", distanceKm: 2.5 },
    { id: 3, start: "Kukatpally", drop: "Miyapur", distanceKm: 4.8 },
    { id: 4, start: "Gachibowli", drop: "Financial District", distanceKm: 5.5 },
    { id: 5, start: "LB Nagar", drop: "Dilsukhnagar", distanceKm: 3.0 },
    { id: 6, start: "Secunderabad", drop: "Begumpet", distanceKm: 4.2 },
    { id: 7, start: "Charminar", drop: "Mehdipatnam", distanceKm: 8.5 },
    { id: 8, start: "Uppal", drop: "Habsiguda", distanceKm: 5.0 },
    { id: 9, start: "Kondapur", drop: "Gachibowli", distanceKm: 4.0 },
    { id: 10, start: "Banjara Hills", drop: "Jubilee Hills", distanceKm: 3.5 },
    { id: 11, start: "JNTU", drop: "KPHB", distanceKm: 2.8 },
    { id: 12, start: "SR Nagar", drop: "Ameerpet", distanceKm: 2.2 },
    { id: 13, start: "Begumpet", drop: "Somajiguda", distanceKm: 3.0 },
    { id: 14, start: "Tolichowki", drop: "Mehdipatnam", distanceKm: 3.5 },
    { id: 15, start: "Nampally", drop: "Abids", distanceKm: 1.8 },
    { id: 16, start: "Malakpet", drop: "Koti", distanceKm: 2.5 },
    { id: 17, start: "RTC X Roads", drop: "Musheerabad", distanceKm: 2.0 },
    { id: 18, start: "Kompally", drop: "Suchitra", distanceKm: 4.5 },
    { id: 19, start: "Alwal", drop: "Bollaram", distanceKm: 5.2 },
    { id: 20, start: "Shamirpet", drop: "Kompally", distanceKm: 12.0 },
    { id: 21, start: "Attapur", drop: "Rajendranagar", distanceKm: 4.0 },
    { id: 22, start: "Manikonda", drop: "Gachibowli", distanceKm: 3.8 },
    { id: 23, start: "Film Nagar", drop: "Jubilee Hills", distanceKm: 2.5 },
    { id: 24, start: "Nizampet", drop: "KPHB", distanceKm: 3.5 },
    { id: 25, start: "Bachupally", drop: "Miyapur", distanceKm: 4.2 },
    { id: 26, start: "ECIL", drop: "Uppal", distanceKm: 6.5 },
    { id: 27, start: "Nagole", drop: "LB Nagar", distanceKm: 5.5 },
    { id: 28, start: "Saidabad", drop: "Santosh Nagar", distanceKm: 2.8 },
    { id: 29, start: "Hayathnagar", drop: "LB Nagar", distanceKm: 7.0 },
    { id: 30, start: "Falaknuma", drop: "Charminar", distanceKm: 3.2 },
    { id: 31, start: "Singapore", drop: "Huzurabad", distanceKm: 5.2},
    { id: 32, start: "kits college", drop: "Huzurabad", distanceKm: 5.2},

    // Inter-city routes - ACCURATE DISTANCES
    { id: 101, start: "Hyderabad", drop: "Vijayawada", distanceKm: 275.0 },
    { id: 102, start: "Hyderabad", drop: "Warangal", distanceKm: 145.0 },
    { id: 103, start: "Hyderabad", drop: "Karimnagar", distanceKm: 165.0 },
    { id: 104, start: "Hyderabad", drop: "Nizamabad", distanceKm: 175.0 },
    { id: 105, start: "Hyderabad", drop: "Khammam", distanceKm: 195.0 },
];

// Normalize location name for matching (lowercase, trim spaces)
const normalizeLocation = (location) => {
    return location?.toLowerCase().trim().replace(/\s+/g, ' ') || '';
};

// Find route between two locations
export const findRoute = (pickup, drop) => {
    const normalizedPickup = normalizeLocation(pickup);
    const normalizedDrop = normalizeLocation(drop);

    // Search for exact match
    const route = routes.find(r =>
        normalizeLocation(r.start) === normalizedPickup &&
        normalizeLocation(r.drop) === normalizedDrop
    );

    if (route) {
        return route;
    }

    // Search for reverse route (if going from drop to start)
    const reverseRoute = routes.find(r =>
        normalizeLocation(r.start) === normalizedDrop &&
        normalizeLocation(r.drop) === normalizedPickup
    );

    if (reverseRoute) {
        return {
            ...reverseRoute,
            start: reverseRoute.drop,
            drop: reverseRoute.start
        };
    }

    return null;
};

// Calculate fare for a given vehicle type and distance
export const calculateFare = (vehicleType, distanceKm) => {
    const rule = fareRules[vehicleType.toLowerCase()];
    if (!rule) return null;
    return Math.round(rule.baseFare + rule.perKm * distanceKm);
};

// Get fares for all vehicle types for a route
export const getAllFares = (distanceKm, route = null) => {
    // If route has fixed fares, use them
    if (route && route.fixedFares) {
        return route.fixedFares;
    }
    // Otherwise calculate based on distance
    return {
        bike_lite: calculateFare('bike_lite', distanceKm),
        bike: calculateFare('bike', distanceKm),
        auto: calculateFare('auto', distanceKm),
        car: calculateFare('car', distanceKm),
    };
};

// Get all unique locations for autocomplete
export const getAllLocations = () => {
    const locations = new Set();
    routes.forEach(route => {
        locations.add(route.start);
        locations.add(route.drop);
    });
    return Array.from(locations).sort();
};

// Search locations by query (for autocomplete)
export const searchLocations = (query) => {
    if (!query || query.length < 2) return [];
    const normalizedQuery = normalizeLocation(query);
    const allLocations = getAllLocations();
    return allLocations.filter(loc =>
        normalizeLocation(loc).includes(normalizedQuery)
    );
};

export default routes;
