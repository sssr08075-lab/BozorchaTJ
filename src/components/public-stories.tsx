"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PublicStory } from "@/lib/marketplace/stores";

type StoryGroup = {
  storeId: string;
  storeName: string;
  publicSlug: string | null;
  logoUrl: string | null;
  stories: PublicStory[];
};

export function PublicStories({
  stories,
  title = "Stories-и мағозаҳо",
  compact = false,
}: {
  stories: PublicStory[];
  title?: string;
  compact?: boolean;
}) {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const groups = useMemo(() => {
    const byStore = new Map<string, StoryGroup>();
    for (const story of stories) {
      const group = byStore.get(story.store_id) ?? {
        storeId: story.store_id,
        storeName: story.store_name,
        publicSlug: story.public_slug,
        logoUrl: story.logo_url,
        stories: [],
      };
      group.stories.push(story);
      byStore.set(story.store_id, group);
    }
    return Array.from(byStore.values());
  }, [stories]);
  const selected = groups.find((group) => group.storeId === activeGroup) ?? null;
  const currentStory = selected?.stories[activeIndex] ?? null;

  function openGroup(storeId: string) {
    setActiveGroup(storeId);
    setActiveIndex(0);
  }

  function closeViewer() {
    setActiveGroup(null);
    setActiveIndex(0);
  }

  function nextStory() {
    if (!selected) return;
    if (activeIndex + 1 < selected.stories.length) setActiveIndex((index) => index + 1);
    else {
      const currentGroupIndex = groups.findIndex((group) => group.storeId === selected.storeId);
      const nextGroup = groups[currentGroupIndex + 1];
      if (nextGroup) {
        setActiveGroup(nextGroup.storeId);
        setActiveIndex(0);
      } else closeViewer();
    }
  }

  function previousStory() {
    if (!selected) return;
    if (activeIndex > 0) setActiveIndex((index) => index - 1);
    else {
      const currentGroupIndex = groups.findIndex((group) => group.storeId === selected.storeId);
      const previousGroup = groups[currentGroupIndex - 1];
      if (previousGroup) {
        setActiveGroup(previousGroup.storeId);
        setActiveIndex(previousGroup.stories.length - 1);
      }
    }
  }

  if (!groups.length) return null;

  return (
    <>
      <section className={compact ? "public-stories public-stories--compact" : "public-stories"} aria-label={title}>
        <div className="public-stories__heading"><div><span className="section-heading__symbol">◉</span><h2>{title}</h2></div><span>{groups.length} мағоза</span></div>
        <div className="public-stories__rail">
          {groups.map((group) => (
            <button className="public-story-store" key={group.storeId} onClick={() => openGroup(group.storeId)} type="button" aria-label={`Кушодани Stories-и ${group.storeName}`}>
              <span className="public-story-store__ring">
                <span className="public-story-store__avatar">
                  {group.logoUrl ? <img alt="" src={group.logoUrl} /> : <span aria-hidden="true">🏪</span>}
                </span>
              </span>
              <strong>{group.storeName}</strong>
              <small>{group.stories.length} Story</small>
            </button>
          ))}
        </div>
      </section>
      {currentStory && selected ? (
        <div className="story-viewer" role="dialog" aria-modal="true" aria-label={`Story-и ${selected.storeName}`} onClick={closeViewer}>
          <div className="story-viewer__panel" onClick={(event) => event.stopPropagation()}>
            <div className="story-viewer__progress">
              {selected.stories.map((story, index) => <span className={index <= activeIndex ? "is-active" : ""} key={story.story_id} />)}
            </div>
            <header className="story-viewer__header">
              <span className="story-viewer__avatar">{selected.logoUrl ? <img alt="" src={selected.logoUrl} /> : "🏪"}</span>
              <strong>{selected.storeName}</strong>
              <time dateTime={currentStory.uploaded_at}>{new Date(currentStory.uploaded_at).toLocaleTimeString("tg-TJ", { hour: "2-digit", minute: "2-digit" })}</time>
              <button onClick={closeViewer} type="button" aria-label="Пӯшидан">×</button>
            </header>
            <div className="story-viewer__media">
              {currentStory.mime_type.startsWith("video/") ? <video autoPlay controls playsInline src={currentStory.media_url} /> : <img alt={`Story аз ${selected.storeName}`} src={currentStory.media_url} />}
              <button className="story-viewer__previous" onClick={previousStory} type="button" aria-label="Story-и пешина" />
              <button className="story-viewer__next" onClick={nextStory} type="button" aria-label="Story-и навбатӣ" />
            </div>
            <footer className="story-viewer__footer">
              {selected.publicSlug ? <Link href={`/stores/${selected.publicSlug}`} onClick={closeViewer}>Дидани мағоза →</Link> : <span>{selected.storeName}</span>}
              <span>{activeIndex + 1} / {selected.stories.length}</span>
            </footer>
          </div>
        </div>
      ) : null}
    </>
  );
}
