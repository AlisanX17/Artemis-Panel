import { DOCUMENTATION } from '@/constants/Project'

/** Every page's help link goes to the Artemis documentation. */
export function getDocsUrl(_pagePath: string): string {
  return DOCUMENTATION
}
