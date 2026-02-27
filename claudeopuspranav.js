import OpenAI from "openai";
const client = new OpenAI({
  baseURL: "https://api.puter.com/puterai/openai/v1/",
  apiKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0IjoiZ3VpIiwidiI6IjAuMC4wIiwidSI6IlFLcXF4YzVZU1MySng1aFh5R00rSVE9PSIsInV1IjoieFJZcG1teWNUeUN0emorNm9JQmxOUT09IiwiaWF0IjoxNzcyMTk2OTg4fQ.3SQQkQVRLHLf03ZgeTIQRIVW7cYgtyvL2wFTuNxK8uM", // Get from puter.com/dashboard
});
