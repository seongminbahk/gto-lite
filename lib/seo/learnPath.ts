/** The /learn page's address, apart from its content so client code can link to it without loading the notes. */
export const LEARN_PATH = "/learn";

/** One concept's place on the /learn page. */
export function conceptPath(id: string): string {
  return `${LEARN_PATH}#${id}`;
}
