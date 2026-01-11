const path = require('path');

// ALWAYS load .env from project root
require('dotenv').config({
  path: path.resolve(process.cwd(), '.env')
});


console.log('ENV CHECK:', {
  TEST_ENV: process.env.TEST_ENV
});


function getBaseUrl() {
  const env = process.env.TEST_ENV;

  if (!env) {
    throw new Error('TEST_ENV is not defined in .env file');
  }

  switch (env.toUpperCase()) {
    case 'UAT':
      return process.env.UAT_URL;
    case 'TEST':
      return process.env.TEST_URL;
    case 'PROD':
      return process.env.PROD_URL;
    default:
      throw new Error(`Unsupported TEST_ENV value: ${env}`);
  }
}


function CrmUrl() {
  const env = process.env.TEST_ENV;

  if (!env) {
    throw new Error('TEST_ENV is not defined in .env file');
  }

  switch (env.toUpperCase()) {
    case 'UAT':
      return process.env.UAT_CRM_URL;
    case 'TEST':
      return process.env.TEST_CRM_URL;
    case 'PROD':
      return process.env.PROD_CRM_URL;
    default:
      throw new Error(`Unsupported TEST_ENV value: ${env}`);
  }
}

function getCredentials() {
  if (!process.env.COUNSELOR_USER_ID || !process.env.COUNSELOR_PASSWORD) {
    throw new Error('COUNSELOR_USER_ID or COUNSELOR_PASSWORD is missing in .env file');
  }

  return {
    userId: process.env.COUNSELOR_USER_ID,
    password: process.env.COUNSELOR_PASSWORD
  };
}

function getCredentialsForMHP() {
  if (!process.env.MHP_USER_ID || !process.env.MHP_PASSWORD) {
    throw new Error('MHP_USER_ID or MHP_PASSWORD is missing in .env file');
  }

  return {
    userId: process.env.MHP_USER_ID,
    password: process.env.MHP_PASSWORD
  };
}


module.exports = {
  CrmUrl,
  getBaseUrl,
  getCredentials,
  getCredentialsForMHP
};