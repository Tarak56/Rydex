// SAFRA App Configuration Constants

export const APP_CONFIG = {
    name: 'SAFRA',
    tagline: 'Safety For Women',
    version: '1.0.0',
};

// Ride Types
export const RIDE_TYPES = {
    BIKE: {
        id: 'bike',
        name: 'Bike',
        icon: 'motorbike',
        description: 'Quick & affordable',
        basePrice: 20,
        pricePerKm: 8,
        capacity: 1,
    },
    AUTO: {
        id: 'auto',
        name: 'Auto',
        icon: 'rickshaw',
        description: 'Comfortable rides',
        basePrice: 30,
        pricePerKm: 12,
        capacity: 3,
    },
    CAR: {
        id: 'car',
        name: 'Car',
        icon: 'car',
        description: 'Premium comfort',
        basePrice: 50,
        pricePerKm: 15,
        capacity: 4,
    },
    BIKE_LITE: {
        id: 'bike_lite',
        name: 'Bike Lite',
        icon: 'bicycle',
        description: 'Eco-friendly option',
        basePrice: 15,
        pricePerKm: 6,
        capacity: 1,
    },
};

// Emergency Contacts
export const EMERGENCY_CONTACTS = {
    POLICE: {
        name: 'Police',
        number: '100',
        icon: 'shield',
        color: '#1976D2',
    },
    AMBULANCE: {
        name: 'Ambulance',
        number: '102',
        icon: 'medical',
        color: '#D32F2F',
    },
    WOMEN_HELPLINE: {
        name: 'Women Helpline',
        number: '1091',
        icon: 'call',
        color: '#E91E63',
    },
    EMERGENCY: {
        name: 'Emergency',
        number: '112',
        icon: 'alert-circle',
        color: '#FF5722',
    },
};

// User Roles
export const USER_ROLES = {
    USER: 'user',
    RIDER: 'rider',
    ADMIN: 'admin',
};

// Ride Status
export const RIDE_STATUS = {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    ARRIVING: 'arriving',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
};

// Rider Status
export const RIDER_STATUS = {
    ONLINE: 'online',
    OFFLINE: 'offline',
    ON_RIDE: 'on_ride',
};

// Rider Approval Status
export const RIDER_APPROVAL_STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    BLOCKED: 'blocked',
};

// Vehicle Types
export const VEHICLE_TYPES = {
    BIKE: 'bike',
    AUTO: 'auto',
    CAR: 'car',
};

// SOS Config
export const SOS_CONFIG = {
    LONG_PRESS_DURATION: 5000, // 5 seconds
    ALERT_MESSAGE: 'EMERGENCY ALERT! I need immediate help. This is an SOS from SAFRA app.',
};

// Validation Rules
export const VALIDATION = {
    MIN_PASSWORD_LENGTH: 6,
    PHONE_REGEX: /^[6-9]\d{9}$/,
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    AADHAAR_REGEX: /^\d{12}$/,
    PAN_REGEX: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
    VEHICLE_NUMBER_REGEX: /^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/,
};

// Firestore Collections
export const COLLECTIONS = {
    USERS: 'users',
    RIDERS: 'riders',
    ADMINS: 'admins',
    RIDES: 'rides',
    SOS_ALERTS: 'sos_alerts',
    SAFETY_VIDEOS: 'safetyVideos',
    NOTIFICATIONS: 'notifications',
};

export default {
    APP_CONFIG,
    RIDE_TYPES,
    EMERGENCY_CONTACTS,
    USER_ROLES,
    RIDE_STATUS,
    RIDER_STATUS,
    RIDER_APPROVAL_STATUS,
    VEHICLE_TYPES,
    SOS_CONFIG,
    VALIDATION,
    COLLECTIONS,
};
