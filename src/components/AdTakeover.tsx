"use client";
import { useState } from "react";
import AdSlot, { type AdDeliveryState } from "./AdSlot";
export default function AdTakeover({
  destination,
  children,
  exampleSkin = false,
}: {
  destination: string;
  exampleSkin?: boolean;
  children: React.ReactNode;
}) {
  const [active, setActive] = useState(false);
  const [ad, setAd] = useState<any>(null);
  const [delivery, setDelivery] = useState<AdDeliveryState>("loading");
  const background = ad?.background;
  return (
    <div
      className={
        active ? `paid-takeover${background ? " paid-takeover-photo" : ""}` : ""
      }
      style={
        active && background
          ? {
              backgroundImage: `linear-gradient(90deg, #0a241d40, #0a241d14 50%, #0a241d40), url(${JSON.stringify(background)})`,
            }
          : undefined
      }
    >
      {exampleSkin && (
        <p className="takeover-example-note">
          Mock takeover. Masthead and side panels are measured ad
          placements; the background is decorative. Side panels appear on wide
          screens.
          {["unavailable", "hidden", "image-error"].includes(delivery) && (
            <span className="takeover-delivery-help" role="status">
              The takeover could not be displayed. Check whether your browser is
              blocking this site’s advertising requests or images, allow the
              site for this demonstration, then reload.
            </span>
          )}
          {delivery === "empty" && (
            <span className="takeover-delivery-help" role="status">
              No eligible takeover was returned. Check the mock campaign’s
              status, dates, destination and Show design examples setting.
            </span>
          )}
        </p>
      )}
      <div className="takeover-top shell">
        <AdSlot
          placementKey="destination-masthead"
          destination={destination}
          onReady={setActive}
          onAdChange={setAd}
          onStateChange={setDelivery}
        />
      </div>
      {active && (
        <>
          <div className="paid-rail paid-rail-left">
            <AdSlot placementKey="destination-left" destination={destination} />
          </div>
          <div className="paid-rail paid-rail-right">
            <AdSlot
              placementKey="destination-right"
              destination={destination}
            />
          </div>
        </>
      )}
      <div className="takeover-content">{children}</div>
    </div>
  );
}
