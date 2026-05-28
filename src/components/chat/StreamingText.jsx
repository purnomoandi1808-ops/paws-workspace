import { useState, useEffect } from 'react';

function StreamingText({ text }) {
  const [displayed, setDisplayed] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    // Always use the latest text from the store (which accumulates)
    setDisplayed(text);
  }, [text]);

  return (
    <div className="text-text-primary leading-relaxed">
      <span dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, '<br/>') }} />
      <span className="stream-cursor" />
    </div>
  );
}

export default StreamingText;
