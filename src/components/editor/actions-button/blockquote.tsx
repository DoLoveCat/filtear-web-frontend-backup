// File: BlockquoteButton.tsx
import * as React from 'react';
import { forwardRef, useCallback } from 'react';
import type { Editor } from '@tiptap/react';

import { useHotkeys } from 'react-hotkeys-hook';
import { IconButton, type ButtonProps } from '@chakra-ui/react';
import { Tooltip } from '@/components';
import { cn } from '@/utils/cn';
import { useCurrentEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';

StarterKit.configure({
  blockquote: {}, 
})

// --- 图标组件 ---
export const BlockQuoteIcon = React.memo(
  ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
    <svg
      width="24"
      height="24"
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M8 6C8 5.45 8.45 5 9 5H16C16.55 5 17 5.45 17 6C17 6.55 16.55 7 16 7H9C8.45 7 8 6.55 8 6Z" />
      <path d="M4 3C4.55 3 5 3.45 5 4V20C5 20.55 4.55 21 4 21C3.45 21 3 20.55 3 20V4C3 3.45 3.45 3 4 3Z" />
      <path d="M8 12C8 11.45 8.45 11 9 11H20C20.55 11 21 11.45 21 12C21 12.55 20.55 13 20 13H9C8.45 13 8 12.55 8 12Z" />
      <path d="M8 18C8 17.45 8.45 17 9 17H16C16.55 17 17 17.45 17 18C17 18.55 16.55 19 16 19H9C8.45 19 8 18.55 8 18Z" />
    </svg>
  )
);
BlockQuoteIcon.displayName = 'BlockQuoteIcon';

// --- 快捷键配置 ---
const blockquoteShortcutKey = 'ctrl-shift-b';
const blockquoteLabel = 'Blockquote';

function useBlockquoteAction(editor: Editor | null, disabled: boolean = false) {
  const isDisabled = disabled || !editor;
  const isActive = editor?.isActive('blockquote') ?? false;

  const handleToggle = useCallback(() => {
    if (!editor || isDisabled) return;
    editor.chain().focus().toggleWrap('blockquote').run();
  }, [editor, isDisabled]);

  return {
    isDisabled,
    isActive,
    handleToggle,
    Icon: BlockQuoteIcon,
    label: blockquoteLabel,
    shortcutKey: blockquoteShortcutKey,
  };
}

export interface BlockquoteButtonProps extends ButtonProps {
  text?: string;
}

export const BlockquoteButton = forwardRef<HTMLButtonElement, BlockquoteButtonProps>(
  ({ text, className = '', disabled, onClick, children, ...buttonProps }, ref) => {
    // ✅ Hook 在组件内部使用
    const { editor } = useCurrentEditor();

    const {
      isDisabled,
      isActive,
      handleToggle,
      Icon,
      label,
      shortcutKey,
    } = useBlockquoteAction(editor, disabled);

    useHotkeys(shortcutKey, handleToggle);

    const handleClick = React.useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented && !isDisabled) {
          handleToggle();
        }
      },
      [onClick, isDisabled, handleToggle]
    );

    if (!editor || !editor.isEditable) return null;

    return (
      <Tooltip
        content={text || label}
        openDelay={100}
        disabled={isDisabled}
        positioning={{ placement: 'top' }}
      >
        <IconButton
          ref={ref}
          type="button"
          className={cn(className.trim())}
          role="button"
          disabled={isDisabled}
          aria-label={label}
          aria-pressed={isActive}
          variant="ghost"
          onClick={handleClick}
          {...buttonProps}
        >
          {children || <Icon className="tiptap-button-icon" />}
        </IconButton>
      </Tooltip>
    );
  }
);

BlockquoteButton.displayName = 'BlockquoteButton';

export default BlockquoteButton;
