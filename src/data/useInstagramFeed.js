import { useEffect, useState } from 'react';

// Latest Instagram photos from the site's server function (see /api/instagram.js).
// Returns [] when the owner hasn't connected Instagram or the function isn't deployed;
// the Home page then falls back to the post links pasted in Sanity.
const ENDPOINT = import.meta.env.VITE_IG_FEED_URL;

export const useInstagramFeed = () => {
  const [posts, setPosts] = useState([]);
  useEffect(() => {
    if (!ENDPOINT) return undefined;
    const controller = new AbortController();
    fetch(ENDPOINT, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((d) => setPosts(Array.isArray(d.posts) ? d.posts : []))
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return posts;
};
