import React from 'react';
import { MarketingCalendar } from '@/components/MarketingCalendar';

export const metadata = {
  title: 'Seasonal Calendar & Alerts | AI Marketing OS',
  description: 'Proactive seasonal marketing calendar with 21-day advance warning triggers and automated campaign roadmap generation.',
};

export default function CalendarPage() {
  return <MarketingCalendar />;
}
