#!/bin/bash

# Install additional dependencies needed for the dashboard
pnpm add @google/generative-ai@^0.24.1 \
  @supabase/ssr@^0.7.0 \
  @supabase/supabase-js@^2.75.0 \
  @tanstack/react-table@^8.21.3 \
  @stripe/stripe-js@^8.1.0 \
  @vercel/speed-insights@^1.2.0 \
  date-fns@^3.6.0 \
  framer-motion@^11.18.2 \
  js-cookie@^3.0.5 \
  next-auth@^4.24.11 \
  numeral@^2.0.6 \
  react-hook-form@^7.65.0 \
  react-hot-toast@^2.4.1 \
  react-icons@^5.5.0 \
  recharts@^2.15.4 \
  stripe@^19.1.0 \
  zod@^3.25.76

echo "Dependencies installed!"
