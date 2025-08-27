// import geoip from 'geoip-lite';

// export const location = (req, res, next) => {
//   const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
//   const geo = geoip.lookup(ip);
  
//   if (geo) {
//     req.location = {
//       lat: geo.ll[0],
//       long: geo.ll[1],
//       city: geo.city,
//       country: geo.country
//     };
//   }
  
//   next();
// };