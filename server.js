/* =========================================================
   APEXPRINT DIGITAL CENTRE — NODE.JS BACKEND SERVER
   Zero external dependencies required.
   Run with:  node server.js
   URL:       http://localhost:3000
   Admin:     http://localhost:3000/admin.html
========================================================= */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const ENQUIRIES_FILE = path.join(DATA_DIR, "enquiries.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const VALID_STATUSES = new Set(["new", "in_progress", "completed"]);

const SERVICES_CATALOG = [
  { id: "bw-xerox", name: "Black & White Xerox", category: "print", tag: "A4 • Legal • A3" },
  { id: "colour-xerox", name: "Colour Xerox", category: "print", tag: "True Colour Match" },
  { id: "colour-printing", name: "Colour Printing", category: "print", tag: "Glossy & Matte" },
  { id: "document-printing", name: "Document Printing", category: "print", tag: "Single & Duplex" },
  { id: "photo-printing", name: "Photo Printing", category: "print", tag: "Passport & Sizes" },
  { id: "scanning", name: "Scanning", category: "digital", tag: "PDF • JPG • Multi-Page" },
  { id: "lamination", name: "Lamination", category: "finish", tag: "ID to A3 Size" },
  { id: "spiral-binding", name: "Spiral Binding", category: "finish", tag: "Clean Professional Finish" },
  { id: "resume-project", name: "Resume & Project Printing", category: "finish", tag: "Student & Career Ready" },
  { id: "online-applications", name: "Online Application Services", category: "digital", tag: "Guided Assistance" },
  { id: "id-card-printing", name: "ID Card Printing", category: "finish", tag: "PVC & Lanyard Ready" },
  { id: "document-typing", name: "Document Typing", category: "digital", tag: "Formatting & Proofing" },
];

// Ensure data directory and storage file exist
function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ENQUIRIES_FILE)) {
    fs.writeFileSync(ENQUIRIES_FILE, "[]\n", "utf8");
  }
}

function readEnquiries() {
  ensureStorage();
  try {
    const raw = fs.readFileSync(ENQUIRIES_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeEnquiries(list) {
  ensureStorage();
  fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(Object.assign(new Error("Payload too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(Object.assign(new Error("Invalid JSON body"), { statusCode: 400 }));
      }
    });

    req.on("error", reject);
  });
}

function sanitizeText(value, maxLen = 1000) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function generateReferenceId() {
  const stamp = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `APX-${stamp}`;
}

function serveStaticFile(reqPath, res) {
  const safePath = reqPath === "/" ? "/index.html" : reqPath;
  const resolved = path.resolve(ROOT_DIR, "." + path.normalize(safePath));

  // Prevent path traversal outside workspace root or into private data/server files
  if (
    !resolved.startsWith(ROOT_DIR + path.sep) ||
    resolved.startsWith(DATA_DIR + path.sep) ||
    path.basename(resolved) === "server.js" ||
    path.basename(resolved) === "package.json"
  ) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  fs.stat(resolved, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "X-Content-Type-Options": "nosniff",
    });
    fs.createReadStream(resolved).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;
  const method = req.method || "GET";

  try {
    // 1. Health check
    if (pathname === "/api/health" && method === "GET") {
      return sendJson(res, 200, {
        status: "ok",
        service: "ApexPrint Digital Centre API",
        uptimeSeconds: Math.round(process.uptime()),
        enquiriesCount: readEnquiries().length,
        timestamp: new Date().toISOString(),
      });
    }

    // 2. Services catalog
    if (pathname === "/api/services" && method === "GET") {
      return sendJson(res, 200, { services: SERVICES_CATALOG });
    }

    // 3. List enquiries
    if (pathname === "/api/enquiries" && method === "GET") {
      const statusFilter = url.searchParams.get("status");
      let enquiries = readEnquiries();
      if (statusFilter && VALID_STATUSES.has(statusFilter)) {
        enquiries = enquiries.filter((item) => item.status === statusFilter);
      }
      return sendJson(res, 200, {
        count: enquiries.length,
        enquiries,
      });
    }

    // 4. Create new enquiry
    if (pathname === "/api/enquiries" && method === "POST") {
      const body = await readJsonBody(req);
      const name = sanitizeText(body.name, 120);
      const phone = sanitizeText(body.phone, 30);
      const phoneDigits = phone.replace(/\D/g, "");
      const service = sanitizeText(body.service, 100);
      const message = sanitizeText(body.message, 2000);

      const errors = {};
      if (name.length < 2) {
        errors.name = "Please enter your full name (at least 2 characters).";
      }
      if (phoneDigits.length < 10 || phoneDigits.length > 15) {
        errors.phone = "Please enter a valid phone number (10–15 digits).";
      }
      if (message.length < 8) {
        errors.message = "Please enter a brief message (at least 8 characters).";
      }

      if (Object.keys(errors).length > 0) {
        return sendJson(res, 400, {
          error: "Validation failed",
          fields: errors,
        });
      }

      const enquiry = {
        id: generateReferenceId(),
        name,
        phone,
        service: service || "General Enquiry",
        message,
        status: "new",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const enquiries = readEnquiries();
      enquiries.unshift(enquiry);
      writeEnquiries(enquiries);

      return sendJson(res, 201, {
        message: "Enquiry saved successfully.",
        enquiry,
      });
    }

    // 5. Update enquiry status
    const patchMatch = pathname.match(/^\/api\/enquiries\/([A-Za-z0-9-]+)$/);
    if (patchMatch && method === "PATCH") {
      const id = patchMatch[1];
      const body = await readJsonBody(req);
      const status = sanitizeText(body.status, 30);

      if (!VALID_STATUSES.has(status)) {
        return sendJson(res, 400, {
          error: "Invalid status. Use: new, in_progress, or completed.",
        });
      }

      const enquiries = readEnquiries();
      const idx = enquiries.findIndex((item) => item.id === id);
      if (idx === -1) {
        return sendJson(res, 404, { error: "Enquiry not found." });
      }

      enquiries[idx].status = status;
      enquiries[idx].updatedAt = new Date().toISOString();
      writeEnquiries(enquiries);

      return sendJson(res, 200, {
        message: "Enquiry updated.",
        enquiry: enquiries[idx],
      });
    }

    // 6. Delete enquiry
    if (patchMatch && method === "DELETE") {
      const id = patchMatch[1];
      const enquiries = readEnquiries();
      const filtered = enquiries.filter((item) => item.id !== id);
      if (filtered.length === enquiries.length) {
        return sendJson(res, 404, { error: "Enquiry not found." });
      }

      writeEnquiries(filtered);
      return sendJson(res, 200, { message: "Enquiry deleted.", id });
    }

    // Unknown API route
    if (pathname.startsWith("/api/")) {
      return sendJson(res, 404, { error: "API endpoint not found." });
    }

    // Serve static frontend files
    if (method === "GET" || method === "HEAD") {
      return serveStaticFile(pathname, res);
    }

    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
  } catch (err) {
    const code = err.statusCode || 500;
    console.error(`[${new Date().toISOString()}]`, err.message);
    return sendJson(res, code, { error: err.message || "Internal server error" });
  }
});

ensureStorage();
server.listen(PORT, "127.0.0.1", () => {
  console.log(`\n  ApexPrint Digital Centre server is running!`);
  console.log(`  Website:   http://localhost:${PORT}`);
  console.log(`  Dashboard: http://localhost:${PORT}/admin.html`);
  console.log(`  API Health: http://localhost:${PORT}/api/health\n`);
});
