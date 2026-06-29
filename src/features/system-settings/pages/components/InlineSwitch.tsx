/**
 * InlineSwitch（M3 行内开关组件）
 *
 * 用于字段库表格内三列开关（入职表显示/员工必填/个人可见）
 * - 即时生效
 * - 错误时回滚 + 提示
 */

import React, { useState } from 'react';

export interface InlineSwitchProps {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void | Promise<void>;
  ariaLabel?: string;
}

export const InlineSwitch: React.FC<InlineSwitchProps> = ({
  checked,
  disabled = false,
  onChange,
  ariaLabel,
}) => {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    if (disabled || pending) return;
    setPending(true);
    try {
      await onChange(!checked);
    } catch (err) {
      console.error('Inline switch update failed:', err);
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || pending}
      aria-label={ariaLabel}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
        checked ? 'bg-blue-500' : 'bg-gray-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${
        pending ? 'opacity-70' : ''
      }`}
    >
      <span
        className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-1'
        }`}
      />
    </button>
  );
};
