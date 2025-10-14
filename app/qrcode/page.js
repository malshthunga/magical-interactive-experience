import Image from "next/image";
import "./qrcode.css";

export default function QRCode() {
  return (
    <main className="background">
      <div className="qr-container">
        <h1 className="qr-title">Share Your Feedback</h1>
        <div className="qr-bg">
          <Image
            className="qr-code"
            src="/Butterfly Wall SXSW Sydney 2025.png"
            alt="QR Code"
            width={500}
            height={500}
          />
        </div>
      </div>
    </main>
  );
}
