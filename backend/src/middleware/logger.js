// Custom Logger Middleware
export const logger = (req, res, next) => {
  const start = Date.now();
  const time = new Date().toISOString();
  
  // Hook into response finish event to capture status code
  res.on('finish', () => {
    const duration = Date.now() - start;
    const { method, originalUrl } = req;
    const { statusCode } = res;
    
    // Select status icon/color prefix
    let statusMarker = '🟢'; // 2xx Success
    if (statusCode >= 300 && statusCode < 400) statusMarker = '🔵'; // 3xx Redirection
    else if (statusCode >= 400 && statusCode < 500) statusMarker = '🟡'; // 4xx Client Error
    else if (statusCode >= 500) statusMarker = '🔴'; // 5xx Server Error
    
    console.log(`[${time}] ${statusMarker} ${method} ${originalUrl} - Status: ${statusCode} (${duration}ms)`);
  });
  
  next();
};
