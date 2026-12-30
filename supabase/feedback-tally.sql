-- Run as the project owner in SQL Editor. Counts submissions, not distinct people.
select source, choice, count(*) as submissions
from public.lesson_feedback
group by source, choice
order by source, submissions desc, choice;
