import React from 'react';

export const StatusBadge = ({ status }) => (
  <span className={`status-badge ${status || 'draft'}`}>{status || 'draft'}</span>
);

export const Alert = ({ type = 'error', children }) => children ? (
  <div role="alert" className={`app-alert ${type === 'ok' ? 'success' : ''}`}>{children}</div>
) : null;

export const fmt = (d) => d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '-';
