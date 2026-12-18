import { useEffect, useState } from 'react';
import { api, type HrTopicResponse } from '../services/api';

export function useHrTopic(slug: string) {
  const [topic, setTopic] = useState<HrTopicResponse | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getHrTopic(slug)
      .then((res) => {
        if (active) setTopic(res);
      })
      .catch(() => {
        // Non-blocking: informational pages preserve static fallback content
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return topic;
}
