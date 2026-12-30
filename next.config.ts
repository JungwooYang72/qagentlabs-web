import type { NextConfig } from "next";
import { MACHINECARE_FREE } from "./src/lib/machinecare-free";

import { ensureMachineCareDownload } from "./scripts/rebuild-machinecare-download";

ensureMachineCareDownload();

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/downloads/machinecare/QAgent-MachineCare-Free-0.1.0-free.2-win-x64.zip",
        destination: MACHINECARE_FREE.path,
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/driver-hub/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
      {
        source: MACHINECARE_FREE.path,
        headers: [
          { key: "Content-Disposition", value: `attachment; filename="${MACHINECARE_FREE.filename}"` },
        ],
      },
    ];
  },
};

export default nextConfig;
