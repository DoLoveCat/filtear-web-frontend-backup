import { forwardRef, useCallback, useMemo } from 'react';
import { useCurrentEditor, type Editor } from '@tiptap/react';
import type { MouseEvent } from 'react';
import type { ButtonProps } from '@chakra-ui/react';
import { IconButton } from '@chakra-ui/react';

import { useHotkeys } from 'react-hotkeys-hook';

import { Tooltip } from '@/components';
import { cn } from '@/utils/cn';

import * as React from "react"


export const DividerIcon = React.memo(
  ({ className, ...props }: React.SVGProps<SVGSVGElement>) => {
    return (
      <svg
        width="24"
        height="24"
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        <line
          x1="4"
          y1="12"
          x2="20"
          y2="12"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    )
  }
)
DividerIcon.displayName = "DividerIcon"




// --- 配置 ---
const hrShortcutKey = 'Ctrl-Shift-h';
const hrLabel = 'Insert Divider';

// --- 工具函数 ---

function canInsertHR(editor: Editor | null): boolean {
  if (!editor) return false;
  try {
    return editor.can().setHorizontalRule();
  } catch {
    return false;
  }
}

function insertHR(editor: Editor | null): void {
  if (!editor) return;
  editor.chain().focus().setHorizontalRule().run();
}

function isHRDisabled(editor: Editor | null, userDisabled: boolean = false): boolean {
  if (userDisabled) return true;
  return !canInsertHR(editor);
}

// --- Hook ---

function useHorizontalRuleAction(editor: Editor | null, disabled: boolean = false) {
  const isDisabled = isHRDisabled(editor, disabled);
  const canExecute = useMemo(() => canInsertHR(editor), [editor]);

  const handleInsert = useCallback(() => {
    if (!editor || isDisabled) return;
    insertHR(editor);
  }, [editor, isDisabled]);

  return {
    isDisabled,
    canExecute,
    handleInsert,
    Icon: DividerIcon,
    label: hrLabel,
    shortcutKey: hrShortcutKey,
  };
}

// --- HorizontalRuleButton 组件 ---

export interface HorizontalRuleButtonProps extends ButtonProps {
  editor?: Editor | null;
  text?: string;
}

export const HorizontalRuleButton = forwardRef<HTMLButtonElement, HorizontalRuleButtonProps>(
  ({ text, className = '', disabled, onClick, children, ...buttonProps }, ref) => {
    const { editor } = useCurrentEditor();

    const { isDisabled, handleInsert, Icon, label, shortcutKey } = useHorizontalRuleAction(
      editor,
      disabled
    );

    useHotkeys(shortcutKey, handleInsert);

    const handleClick = useCallback(
      (e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented && !isDisabled) {
          handleInsert();
        }
      },
      [onClick, isDisabled, handleInsert]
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

HorizontalRuleButton.displayName = 'HorizontalRuleButton';

export default HorizontalRuleButton;
