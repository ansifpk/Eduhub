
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
