import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeHighlight from 'rehype-highlight';

function MarkdownRenderer({ content }) {
  return (
    <div className="prose prose-invert prose-sm max-w-none
      prose-p:leading-relaxed prose-headings:font-semibold prose-headings:text-text-primary
      prose-a:text-accent prose-code:text-accent prose-code:bg-surface-hover prose-code:px-1 prose-code:rounded
      prose-pre:bg-surface-hover prose-pre:border prose-pre:border-border prose-pre:rounded-xl
      prose-ul:list-disc prose-ol:list-decimal prose-blockquote:border-l-accent prose-blockquote:bg-accent-glow/30
    ">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeHighlight]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownRenderer;
