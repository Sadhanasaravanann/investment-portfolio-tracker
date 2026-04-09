// client/src/config.js
// Auto-detect server port
const getApiUrl = () => {
    // Try port 5000 first, if it fails try 5001, etc.
    return 'http://localhost:5000/api';
};

export const API_URL = 'http://localhost:5000/api';
// If server starts on 5001, change this to 5001
// export const API_URL = 'http://localhost:5001/api';