
UPDATE complaints SET status = 'Čeka se dio' WHERE status IN ('U obradi', 'Odobrena', 'Odbijena');
