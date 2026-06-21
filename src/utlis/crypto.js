const bcrypt =
  require(
    "bcryptjs"
  );

const hashValue =
  async (
    value
  ) => {
    return bcrypt.hash(
      value,
      10
    );
  };

const compareHash =
  async (
    value,
    hash
  ) => {
    if (!value || !hash) {
       return false
    }
    return bcrypt.compare(
      value,
      hash
    );
  };

module.exports = {
  hashValue,
  compareHash,
};