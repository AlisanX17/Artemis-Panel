import { REPO_URL, UPSTREAM_URL } from '@/constants/Project'
import { FC } from 'react'

export const Footer: FC = ({ ...props }) => {
  return (
    <div className="relative flex w-full pt-1 pb-3" {...props}>
      <p dir="ltr" className="text-muted-foreground inline-block flex-grow text-center text-xs">
        <a className="text-primary hover:underline" href={REPO_URL} target="_blank" rel="noreferrer">
          Artemis
        </a>
        , built on{' '}
        <a className="hover:underline" href={UPSTREAM_URL} target="_blank" rel="noreferrer">
          PasarGuard
        </a>{' '}
        (AGPL-3.0)
      </p>
    </div>
  )
}
