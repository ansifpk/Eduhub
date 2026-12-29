/**
 * Generic persistence contract shared by every repository.
 *
 * Why it exists:
 *   BaseRepository<T> implements this, so all three repositories
 *   (User/Admin/Instructor) inherit a *typed* CRUD contract instead of an
 *   untyped `any` bag of helpers. Use cases never depend on it directly —
 *   they depend on their own domain ports (IUserRepository, IAdminRepository,
 *   ...), which extend/narrow these operations with domain semantics
 *   (findByEmail, block, ...). This interface types the shared base itself.
 *
 * Design notes:
 *   - `T` is the domain entity (Iuser, ...).
 *   - filter/update/data are `object` on purpose: Mongo queries use operators
 *     ($set, $gt, $regex, ...) that cannot be expressed as Partial<T>.
 *   - `find` is declared `T[] | null` to stay Liskov-compatible with the
 *     existing repository overrides (Admin/Instructor declare `| null`);
 *     in practice mongoose `find` always resolves to an array, never null.
 *   - `updateById` resolves with the *updated* document (new: true) or null.
 */
export interface IBaseRepository<T> {
    /** Insert a document; resolves with the persisted entity. */
    create(data: object): Promise<T>;
    /** Documents matching `filter`, ordered by `sort` (e.g. {createdAt:-1}). */
    find(filter: object, sort: object): Promise<T[] | null>;
    /** Document with this id, or null when it does not exist. */
    findById(id: string): Promise<T | null>;
    /** First document matching `filter`, or null. */
    findOne(filter: object): Promise<T | null>;
    /** `$set`-update a document by id; resolves with the updated entity, or null. */
    updateById(id: string, update: object): Promise<T | null>;
}
