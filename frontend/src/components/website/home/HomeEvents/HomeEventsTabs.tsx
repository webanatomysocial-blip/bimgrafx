"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { Button } from "@/components/website/shared/Button/Button";
import styles from "./HomeEvents.module.css";

export type HomeEventView = {
  day: string;
  monthYear: string;
  id: string;
  status: "upcoming" | "past";
  title: string;
  category: string;
  description: string;
  location: string;
  flag: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
};

type Filter = "all" | "upcoming" | "past";
const TABS: { id: Filter; label: string }[] = [
  { id: "all", label: "All events" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past events" },
];

// The tabs filter the one static event. A tab with no matching event shows an empty message, not a placeholder event.
export function HomeEventsTabs({
  event,
  instagramHref,
  instagramLabel,
}: {
  event: HomeEventView;
  instagramHref: string | null;
  instagramLabel: string;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const panelId = useId();
  const visible = filter === "all" || filter === event.status;
  const statusLabel = event.status === "past" ? "Past event" : "Upcoming event";

  return (
    <>
      <div className={styles.body}>
      <div role="tablist" aria-label="Filter events" className={styles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${panelId}-${tab.id}`}
            aria-selected={filter === tab.id}
            aria-controls={`${panelId}-panel`}
            className={styles.tab}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${panelId}-panel`} aria-labelledby={`${panelId}-${filter}`} className={styles.panel}>
        {visible ? (
          <article className={styles.event}>
            <div className={styles.date}>
              <p className={styles.day}>{event.day}</p>
              <p className={styles.month}>{event.monthYear}</p>
              <p className={styles.status}>{statusLabel}</p>
            </div>
            <div className={styles.details}>
              <p className={styles.category}>{event.category}</p>
              <h3 className={styles.eventTitle}>{event.title}</h3>
              <p className={styles.eventDescription}>{event.description}</p>
              <p className={styles.location}>
                <span aria-hidden="true">{event.flag} </span>
                {event.location}
              </p>
              {/* Event detail pages are not built: the path has no route, so the link renders as plain text (not clickable). */}
              <Button href={`/events/${event.id}`} variant="link" className={styles.more}>
                Event details
              </Button>
            </div>
          </article>
        ) : (
          <p className={styles.empty} role="status">
            {filter === "upcoming" ? "No upcoming events are scheduled." : "No past events to show."}
          </p>
        )}
      </div>
      </div>

      <div className={styles.media}>
        <Image
          src={event.image}
          alt=""
          width={event.imageWidth}
          height={event.imageHeight}
          sizes="(max-width: 1199px) 100vw, 416px"
          className={styles.image}
        />
        {/* The overlay is always shown. It links only to the Instagram URL in the CMS settings; without one it is inactive
            (no guessed link). */}
        {instagramHref ? (
          <a href={instagramHref} className={styles.instagram} target="_blank" rel="noopener noreferrer">
            <Image src="/assets/icons/social/instagram.svg" alt="" width={24} height={24} unoptimized />
            <span>{instagramLabel}</span>
          </a>
        ) : (
          <span className={styles.instagram} aria-disabled="true">
            <Image src="/assets/icons/social/instagram.svg" alt="" width={24} height={24} unoptimized />
            <span>{instagramLabel}</span>
          </span>
        )}
      </div>
    </>
  );
}
