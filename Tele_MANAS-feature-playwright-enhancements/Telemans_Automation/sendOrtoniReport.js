// const nodemailer = require('nodemailer');
// const fs = require('fs');
// const path = require('path');
// const cheerio = require('cheerio');
// require('dotenv').config();

// const REPORT_DIR = path.join(__dirname, 'ortoni-report');

// // GET LATEST REPORT BY MODIFICATION TIME
// const files = fs.readdirSync(REPORT_DIR).filter(f => f.endsWith('.html'));
// if (files.length === 0) {
//   throw new Error(`No HTML reports found in ${REPORT_DIR}`);
// }

// // Sort by modification time (newest first)
// const latestFile = files
//   .map(file => {
//     const filePath = path.join(REPORT_DIR, file);
//     const stats = fs.statSync(filePath);
//     return { file, mtime: stats.mtime.getTime() };
//   })
//   .sort((a, b) => b.mtime - a.mtime)[0].file;

// const REPORT_PATH = path.join(REPORT_DIR, latestFile);

// console.log(`Found ${files.length} reports. Using LATEST: ${latestFile}`);
// console.log(`All reports: ${files.join(', ')}`);

// const htmlContent = fs.readFileSync(REPORT_PATH, 'utf-8');
// const $ = cheerio.load(htmlContent);

// // PARSE ACTUAL ORTONI JSON DATA
// let passed = 0, failed = 0, skipped = 0, total = 0;
// let suiteEndTime = 'N/A', suiteStartTime = 'N/A', totalDuration = 'N/A';

// const jsonScript = $('#__ORTONI_REPORT_DATA__').html();
// if (jsonScript) {
//   try {
//     const ortoniData = JSON.parse(jsonScript);
//     passed = ortoniData.data.summary.overAllResult.pass || 0;
//     failed = ortoniData.data.summary.overAllResult.fail || 0;
//     skipped = ortoniData.data.summary.overAllResult.skip || 0;
//     total = ortoniData.data.summary.overAllResult.total || 0;

//     // Extract timing info
//     const summary = ortoniData.data.summary;
//     suiteEndTime = summary.lastRunDate || 'N/A';

//     // Calculate suite start time: end time - duration
//     if (suiteEndTime !== 'N/A' && summary.totalDuration) {
//       const endDate = new Date(suiteEndTime);
//       const durationMs = summary.totalDuration;
//       const startDate = new Date(endDate.getTime() - durationMs);

//       suiteStartTime = startDate.toLocaleString('en-GB', {
//         hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
//       }).replace(',', '');
//     } else {
//       suiteStartTime = 'N/A';
//     }


//     // Convert ms to mm:ss format
//     totalDuration = summary.totalDuration ?
//       (() => {
//         const seconds = Math.floor(summary.totalDuration / 1000);
//         const minutes = Math.floor(seconds / 60);
//         const remainingSeconds = seconds % 60;
//         return `${minutes}m ${remainingSeconds}s`;
//       })() : 'N/A';

//     console.log('JSON Parsed:', { passed, failed, skipped, total });
//     console.log('Suite Start:', suiteStartTime);
//     console.log('Suite End:', suiteEndTime);
//     console.log('Total Duration:', totalDuration);
//   } catch (e) {
//     console.log('JSON parse failed, using fallback:', e.message);
//   }
// }

// console.log(`FINAL: ${passed} passed, ${failed} failed, ${skipped} skipped (Total: ${total})`);

// async function sendEmail() {
//   const transporter = nodemailer.createTransport({
//     host: 'smtp.office365.com',
//     port: 587,
//     secure: false,
//     auth: {
//       user: process.env.EMAIL_FROM,
//       pass: process.env.EMAIL_PASSWORD,
//     },
//   });

//   const now = new Date();
//   const date = now.toLocaleDateString('en-GB');
//   const time = now.toLocaleTimeString('en-GB');
//   const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;

//   const mailOptions = {
//     from: process.env.EMAIL_FROM,
//     to: process.env.EMAIL_TO,
//     subject: `Tele MANAS Sanity Report | ${date} ${suiteStartTime}`,
//     html: `
//       <h3>Hi Everyone,</h3>
// <p><b>Please find below the summary of Tele-Manas Sanity pack Execution.</b></p>

// <table border="1" cellpadding="12" cellspacing="0" style="border-collapse: collapse; font-family: Arial;">
//   <tr style="background-color: #f8f9fa;">
//     <th>Execution Date</th><td>${suiteEndTime}</td>
//   </tr>
//   <tr>
//     <th>Execution Start Time</th><td>${suiteStartTime}</td>
//   </tr>
//   <tr style="background-color: #f8f9fa;">
//     <th>Report File</th><td><b>${latestFile}</b></td>
//   </tr>
//   <tr style="background-color: #e2e3e5;">
//     <th>Execution  End Time</th><td style="font-weight: bold; color: #495057;">${suiteEndTime}</td>
//   </tr>
//   <tr>
//     <th>Total Duration</th><td style="font-weight: bold; color: #007bff;">${totalDuration}</td>
//   </tr>
//   <tr style="background-color: #f8f9fa;">
//     <th>Total Tests</th><td style="font-size: 1.2em; font-weight: bold;">${total}</td>
//   </tr>
//   <tr style="background-color: #d4edda;">
//     <th>PASSED</th><td style="color: #28a745; font-size: 1.3em; font-weight: bold;">${passed}</td>
//   </tr>
//   <tr style="background-color: #f8d7da;">
//     <th>FAILED</th><td style="color: #dc3545; font-size: 1.3em; font-weight: bold;">${failed}</td>
//   </tr>
//   <tr style="background-color: #fff3cd;">
//     <th>SKIPPED</th><td style="color: #856404; font-weight: bold;">${skipped}</td>
//   </tr>
// </table>

// <div style="margin-top: 20px; padding: 15px; background: #e9ecef; border-radius: 8px;">
//   <b>Please find attached the corresponding Execution report.</b><br/>
// </div>

// <p style="margin-top: 20px;">
//   Regards,<br/><b>Automation Team</b>
// </p>

//     `,
//     attachments: [{
//       filename: latestFile,
//       path: REPORT_PATH,
//       contentType: 'text/html'
//     }]
//   };

//   await transporter.sendMail(mailOptions);
//   console.log(`Email sent with LATEST report: ${latestFile}`);
// }

// sendEmail().catch(console.error);


const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
require('dotenv').config();

const REPORT_DIR = path.join(__dirname, 'ortoni-report');
const REPORT_DIR_j = path.join(__dirname, 'reports-json');

// GET LATEST HTML REPORT BY MODIFICATION TIME
const files = fs.readdirSync(REPORT_DIR).filter(f => f.endsWith('.html'));
if (files.length === 0) {
  throw new Error(`No HTML reports found in ${REPORT_DIR}`);
}

// Sort HTML by modification time (newest first)
const latestFile = files
  .map(file => {
    const filePath = path.join(REPORT_DIR, file);
    const stats = fs.statSync(filePath);
    return { file, mtime: stats.mtime.getTime() };
  })
  .sort((a, b) => b.mtime - a.mtime)[0].file;

const REPORT_PATH = path.join(REPORT_DIR, latestFile);

console.log(`Found ${files.length} HTML reports. Using LATEST: ${latestFile}`);
console.log(`All HTML reports: ${files.join(', ')}`);

//  GET LATEST JSON REPORT BY MODIFICATION TIME
const jsonFiles = fs.readdirSync(REPORT_DIR_j).filter(f => f.endsWith('.json'));
let latestJsonFile = null;
let JSON_PATH = null;

if (jsonFiles.length > 0) {
  latestJsonFile = jsonFiles
    .map(file => {
      const filePath = path.join(REPORT_DIR_j, file);
      const stats = fs.statSync(filePath);
      return { file, mtime: stats.mtime.getTime() };
    })
    .sort((a, b) => b.mtime - a.mtime)[0].file;
  
  JSON_PATH = path.join(REPORT_DIR_j, latestJsonFile);
  console.log(`Found ${jsonFiles.length} JSON reports. Using LATEST: ${latestJsonFile}`);
} else {
  console.log('No JSON reports found');
}

const htmlContent = fs.readFileSync(REPORT_PATH, 'utf-8');
const $ = cheerio.load(htmlContent);

// PARSE ACTUAL ORTONI JSON DATA
let passed = 0, failed = 0, skipped = 0, total = 0;
let suiteEndTime = 'N/A', suiteStartTime = 'N/A', totalDuration = 'N/A';

const jsonScript = $('#__ORTONI_REPORT_DATA__').html();
if (jsonScript) {
  try {
    const ortoniData = JSON.parse(jsonScript);
    passed = ortoniData.data.summary.overAllResult.pass || 0;
    failed = ortoniData.data.summary.overAllResult.fail || 0;
    skipped = ortoniData.data.summary.overAllResult.skip || 0;
    total = ortoniData.data.summary.overAllResult.total || 0;

    // Extract timing info
    const summary = ortoniData.data.summary;
    suiteEndTime = summary.lastRunDate || 'N/A';

    // Calculate suite start time: end time - duration
    if (suiteEndTime !== 'N/A' && summary.totalDuration) {
      const endDate = new Date(suiteEndTime);
      const durationMs = summary.totalDuration;
      const startDate = new Date(endDate.getTime() - durationMs);

      suiteStartTime = startDate.toLocaleString('en-GB', {
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }).replace(',', '');
    } else {
      suiteStartTime = 'N/A';
    }

    // Convert ms to mm:ss format
    totalDuration = summary.totalDuration ?
      (() => {
        const seconds = Math.floor(summary.totalDuration / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}m ${remainingSeconds}s`;
      })() : 'N/A';

    console.log('JSON Parsed:', { passed, failed, skipped, total });
    console.log('Suite Start:', suiteStartTime);
    console.log('Suite End:', suiteEndTime);
    console.log('Total Duration:', totalDuration);
  } catch (e) {
    console.log('JSON parse failed, using fallback:', e.message);
  }
}

console.log(`FINAL: ${passed} passed, ${failed} failed, ${skipped} skipped (Total: ${total})`);

async function sendEmail() {
  const transporter = nodemailer.createTransport({
    host: 'smtp.office365.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_FROM,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const now = new Date();
  const date = now.toLocaleDateString('en-GB');
  const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: process.env.EMAIL_TO,
    subject: `Tele MANAS Sanity Report | ${date} ${suiteStartTime}`,
    html: `
      <h3>Hi Everyone,</h3>
      <p><b>Please find below the summary of Tele-Manas Sanity pack Execution.</b></p>

      <table border="1" cellpadding="12" cellspacing="0" style="border-collapse: collapse; font-family: Arial;">
        <tr style="background-color: #f8f9fa;">
          <th>Execution Date</th><td>${suiteEndTime}</td>
        </tr>
        <tr>
          <th>Execution Start Time</th><td>${suiteStartTime}</td>
        </tr>
        <tr style="background-color: #f8f9fa;">
          <th>HTML Report</th><td><b>${latestFile}</b></td>
        </tr>
        ${latestJsonFile ? `<tr><th>JSON Report</th><td><b>${latestJsonFile}</b></td></tr>` : ''}
        <tr style="background-color: #e2e3e5;">
          <th>Execution End Time</th><td style="font-weight: bold; color: #495057;">${suiteEndTime}</td>
        </tr>
        <tr>
          <th>Total Duration</th><td style="font-weight: bold; color: #007bff;">${totalDuration}</td>
        </tr>
        <tr style="background-color: #f8f9fa;">
          <th>Total Tests</th><td style="font-size: 1.2em; font-weight: bold;">${total}</td>
        </tr>
        <tr style="background-color: #d4edda;">
          <th>PASSED</th><td style="color: #28a745; font-size: 1.3em; font-weight: bold;">${passed}</td>
        </tr>
        <tr style="background-color: #f8d7da;">
          <th>FAILED</th><td style="color: #dc3545; font-size: 1.3em; font-weight: bold;">${failed}</td>
        </tr>
        <tr style="background-color: #fff3cd;">
          <th>SKIPPED</th><td style="color: #856404; font-weight: bold;">${skipped}</td>
        </tr>
      </table>

      <div style="margin-top: 20px; padding: 15px; background: #e9ecef; border-radius: 8px;">
        <b>Please find attached the corresponding Execution reports (HTML + JSON).</b><br/>
      </div>

      <p style="margin-top: 20px;">
        Regards,<br/><b>Automation Team</b>
      </p>
    `,
    attachments: [
      {
        filename: latestFile,
        path: REPORT_PATH,
        contentType: 'text/html'
      },
      ...(latestJsonFile ? [{
        filename: latestJsonFile,
        path: JSON_PATH,
        contentType: 'application/json'
      }] : [])
    ]
  };

  await transporter.sendMail(mailOptions);
  console.log(` Email sent with LATEST reports: ${latestFile}${latestJsonFile ? ' + ' + latestJsonFile : ''}`);
}

sendEmail().catch(console.error);
