import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0F1E2E",
          borderRadius: "7px",
          border: "1.5px solid #C5A059",
          color: "#C5A059",
          fontSize: 19,
          fontWeight: 800,
          lineHeight: 1,
        }}
      >
        L
      </div>
    ),
    {
      ...size,
    }
  );
}
