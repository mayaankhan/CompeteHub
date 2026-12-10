const env = require('./env');

// Settings shared by every AWS client (S3, SNS...).
// - On your laptop: AWS_PROFILE points to your `aws login` profile.
// - On EC2: AWS_PROFILE is not set, so the SDK uses the instance's IAM role.
const getClientConfig = () => {
  const config = { region: env.awsRegion };

  if (env.awsProfile) {
    try {
      const { fromLoginCredentials } = require('@aws-sdk/credential-providers');
      config.credentials = fromLoginCredentials({
        profile: env.awsProfile,
        clientConfig: { region: env.awsRegion },
      });
    } catch (error) {
      // package not installed: fall back to the default credential chain
    }
  }

  return config;
};

module.exports = { getClientConfig };