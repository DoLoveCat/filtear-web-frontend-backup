import { forwardRef, useCallback, useMemo } from 'react';
import { useCurrentEditor, type Editor } from '@tiptap/react';
import type { MouseEvent } from 'react';
import type { ButtonProps } from '@chakra-ui/react';
import { IconButton } from '@chakra-ui/react';
import { useHotkeys } from 'react-hotkeys-hook';

import { Tooltip } from '@/components';
import { cn } from '@/utils/cn';
import * as React from "react"

// icon
export const ItalicIcon = React.memo(
  ({ className, ...props }: React.SVGProps<SVGSVGElement>) => {
    return (
      <svg
        width="24"
        height="24"
        className={className}
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        <path
          d="M15.0222 3H19C19.5523 3 20 3.44772 20 4C20 4.55228 19.5523 5 19 5H15.693L10.443 19H14C14.5523 19 15 19.4477 15 20C15 20.5523 14.5523 21 14 21H9.02418C9.00802 21.0004 8.99181 21.0004 8.97557 21H5C4.44772 21 4 20.5523 4 20C4 19.4477 4.44772 19 5 19H8.30704L13.557 5H10C9.44772 5 9 4.55228 9 4C9 3.44772 9.44772 3 10 3H14.9782C14.9928 2.99968 15.0075 2.99967 15.0222 3Z"
          fill="currentColor"
        />
      </svg>
    )
  }
)
ItalicIcon.displayName = "ItalicIcon"

// 快捷键和标签
const italicShortcutKey = 'Ctrl-i';
const italicLabel = 'Italic';

// --- 工具函数 --- //
function canToggleItalic(editor: Editor | null): boolean {
  if (!editor) return false;
  try {
    return editor.can().toggleMark('italic');
  } catch {
    return false;
  }
}

function toggleItalic(editor: Editor | null): void {
  if (!editor) return;
  editor.chain().focus().toggleMark('italic').run();
}

function isItalicActive(editor: Editor | null): boolean {
  if (!editor) return false;
  return editor.isActive('italic');
}

function isItalicDisabled(editor: Editor | null, userDisabled: boolean = false): boolean {
  if (userDisabled) return true;
  return !canToggleItalic(editor);
}

// Hook//
function useItalicAction(editor: Editor | null, disabled: boolean = false) {
  const isDisabled = isItalicDisabled(editor, disabled);
  const isActive = isItalicActive(editor);
  const canExecute = useMemo(() => canToggleItalic(editor), [editor]);

  const handleItalic = useCallback(() => {
    if (!editor || isDisabled) return;
    toggleItalic(editor);
  }, [editor, isDisabled]);

  return {
    isDisabled,
    isActive,
    canExecute,
    handleItalic,
    Icon: ItalicIcon,
    label: italicLabel,
    shortcutKey: italicShortcutKey,
  };
}

// ItalicButton Component//
export interface ItalicButtonProps extends ButtonProps {
  editor?: Editor | null;
  text?: string;
}

export const ItalicButton = forwardRef<HTMLButtonElement, ItalicButtonProps>(
  ({ text, className = '', disabled, onClick, children, ...buttonProps }, ref) => {
    const { editor } = useCurrentEditor();

    const { isDisabled, isActive, handleItalic, Icon, label, shortcutKey } = useItalicAction(
      editor,
      disabled
    );

    useHotkeys(shortcutKey, handleItalic);

    const handleClick = useCallback(
      (e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented && !isDisabled) {
          handleItalic();
        }
      },
      [onClick, isDisabled, handleItalic]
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

ItalicButton.displayName = 'ItalicButton';

export default ItalicButton;
