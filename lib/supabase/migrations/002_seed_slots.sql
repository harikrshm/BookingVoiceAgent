-- Seed initial slot data for testing
-- Creates slots for Monday-Friday, 9 AM - 6 PM IST, 30-minute intervals
-- Run this after creating the tables

-- Function to generate slots for a date range
DO $$
DECLARE
  current_date DATE;
  slot_date DATE;
  slot_time TIME;
  end_time TIME;
  start_date DATE := CURRENT_DATE;
  end_date DATE := CURRENT_DATE + INTERVAL '30 days'; -- Generate slots for next 30 days
BEGIN
  -- Loop through each date
  FOR slot_date IN SELECT generate_series(start_date, end_date, '1 day'::interval)::DATE
  LOOP
    -- Skip weekends (Saturday = 6, Sunday = 0)
    IF EXTRACT(DOW FROM slot_date) NOT IN (0, 6) THEN
      -- Generate slots from 9 AM to 5:30 PM (last slot ends at 6 PM)
      slot_time := '09:00:00'::TIME;
      
      WHILE slot_time < '18:00:00'::TIME LOOP
        end_time := slot_time + INTERVAL '30 minutes';
        
        INSERT INTO slots (date, start_time, end_time, is_available)
        VALUES (slot_date, slot_time, end_time, true)
        ON CONFLICT DO NOTHING;
        
        slot_time := end_time;
      END LOOP;
    END IF;
  END LOOP;
END $$;

