UPDATE public.blog_authors
SET slug = 'urban-kenya',
    bio = COALESCE(bio, 'Founder and editor of ZapMovies. Urban Kenya covers official movie trailers, release dates, cast news and honest takes on the films worth your time.')
WHERE id = 'd4bdb38f-7744-4650-9e1b-85d546369dc1';