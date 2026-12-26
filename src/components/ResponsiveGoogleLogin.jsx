import React, { useEffect, useRef, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';

export const ResponsiveGoogleLogin = props => {
  const container = useRef(null);
  const [width, setWidth] = useState(280);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const updateWidth = () => {
      const nextWidth = Math.min(400, Math.max(200, Math.floor(element.getBoundingClientRect().width)));
      setWidth(nextWidth);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="auth-google-button">
      <GoogleLogin {...props} width={String(width)} />
    </div>
  );
};
