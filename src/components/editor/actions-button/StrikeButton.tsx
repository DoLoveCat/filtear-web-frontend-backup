
import { forwardRef, useCallback, useMemo } from 'react';
import { useCurrentEditor, type Editor } from '@tiptap/react';
import type { MouseEvent } from 'react';
import type { ButtonProps } from '@chakra-ui/react';
import { IconButton } from '@chakra-ui/react';
import { useHotkeys } from 'react-hotkeys-hook';

import { Tooltip } from '@/components';
import { cn } from '@/utils/cn';
import * as React from "react"

export const StrikeIcon = React.memo(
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
          d="M9.00039 3H16.0001C16.5524 3 17.0001 3.44772 17.0001 4C17.0001 4.55229 16.5524 5 16.0001 5H9.00011C8.68006 4.99983 8.36412 5.07648 8.07983 5.22349C7.79555 5.37051 7.55069 5.5836 7.36585 5.84487C7.181 6.10614 7.06155 6.40796 7.01754 6.72497C6.97352 7.04198 7.00623 7.36492 7.11292 7.66667C7.29701 8.18737 7.02414 8.75872 6.50344 8.94281C5.98274 9.1269 5.4114 8.85403 5.2273 8.33333C5.01393 7.72984 4.94851 7.08396 5.03654 6.44994C5.12456 5.81592 5.36346 5.21229 5.73316 4.68974C6.10285 4.1672 6.59256 3.74101 7.16113 3.44698C7.72955 3.15303 8.36047 2.99975 9.00039 3Z"
          fill="currentColor"
        />
        <path
          d="M18 13H20C20.5523 13 21 12.5523 21 12C21 11.4477 20.5523 11 20 11H4C3.44772 11 3 11.4477 3 12C3 12.5523 3.44772 13 4 13H14C14.7956 13 15.5587 13.3161 16.1213 13.8787C16.6839 14.4413 17 15.2044 17 16C17 16.7956 16.6839 17.5587 16.1213 18.1213C15.5587 18.6839 14.7956 19 14 19H6C5.44772 19 5 19.4477 5 20C5 20.5523 5.44772 21 6 21H14C15.3261 21 16.5979 20.4732 17.5355 19.5355C18.4732 18.5979 19 17.3261 19 16C19 14.9119 18.6453 13.8604 18 13Z"
          fill="currentColor"
        />
      </svg>
    )
  }
)
StrikeIcon.displayName = "StrikeIcon"

// 快捷键和标签
const strikeShortcutKey = 'Ctrl-Shift-s';
const strikeLabel = 'Strike';

// --- 工具函数 --- //

function canToggleStrike(editor: Editor | null): boolean {
  if (!editor) return false;
  try {
    return editor.can().toggleMark('strike');
  } catch {
    return false;
  }
}

function toggleStrike(editor: Editor | null): void {
  if (!editor) return;
  editor.chain().focus().toggleMark('strike').run();
}

function isStrikeActive(editor: Editor | null): boolean {
  if (!editor) return false;
  return editor.isActive('strike');
}

function isStrikeDisabled(editor: Editor | null, userDisabled: boolean = false): boolean {
  if (userDisabled) return true;
  return !canToggleStrike(editor);
}

// --- Hook --- //

function useStrikeAction(editor: Editor | null, disabled: boolean = false) {
  const isDisabled = isStrikeDisabled(editor, disabled);
  const isActive = isStrikeActive(editor);
  const canExecute = useMemo(() => canToggleStrike(editor), [editor]);

  const handleStrike = useCallback(() => {
    if (!editor || isDisabled) return;
    toggleStrike(editor);
  }, [editor, isDisabled]);

  return {
    isDisabled,
    isActive,
    canExecute,
    handleStrike,
    Icon: StrikeIcon,
    label: strikeLabel,
    shortcutKey: strikeShortcutKey,
  };
}

// --- StrikeButton Component --- //

export interface StrikeButtonProps extends ButtonProps {
  editor?: Editor | null;
  text?: string;
}

export const StrikeButton = forwardRef<HTMLButtonElement, StrikeButtonProps>(
  ({ text, className = '', disabled, onClick, children, ...buttonProps }, ref) => {
    const { editor } = useCurrentEditor();

    const {
      isDisabled,
      isActive,
      handleStrike,
      Icon,
      label,
      shortcutKey,
    } = useStrikeAction(editor, disabled);

    useHotkeys(shortcutKey, handleStrike);

    const handleClick = useCallback(
      (e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented && !isDisabled) {
          handleStrike();
        }
      },
      [onClick, isDisabled, handleStrike]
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

StrikeButton.displayName = 'StrikeButton';

export default StrikeButton;
