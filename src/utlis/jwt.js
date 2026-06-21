const jwt = require(
  "jsonwebtoken"
);
const env = require("../config/env");



const generateAccessToken =
  (payload) => {

    console.log(  env.JWT.ACCESS_SECRET);
    
    return jwt.sign(
      payload,
      env.JWT.ACCESS_SECRET
        ,
      {
        expiresIn:
          env.JWT
            .ACCESS_EXPIRE,
      }
    );
  };

const generateRefreshToken =
  (payload) => {
    return jwt.sign(
      payload,
      ENV.JWT
        .REFRESH_SECRET,
      {
        expiresIn:
          ENV.JWT
            .REFRESH_EXPIRE,
      }
    );
  };

const verifyAccessToken =
  (token) => {

    return jwt.verify(
      token,
      env.JWT.ACCESS_SECRET
    );
  };

const verifyRefreshToken =
  (token) => {
      
    return jwt.verify(
      token,
      ENV.JWT
        .REFRESH_SECRET
    );
  };

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};