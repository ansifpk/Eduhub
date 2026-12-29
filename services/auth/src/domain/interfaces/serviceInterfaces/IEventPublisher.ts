// What the application layer needs from the event bus. Use cases and
// controllers depend on this port only; infrastructure decides the transport
// (Kafka today). No kafkajs, no @eduhublearning/common publishers here —
// domain shapes only, so swapping or mocking the bus never touches callers.

export interface UserCreatedEventPayload {
    _id: string;
    name: string;
    email: string;
    isInstructor: boolean;
    password: string;
    createdAt: Date;
}

export interface IEventPublisher {
    userCreated(data: UserCreatedEventPayload): Promise<void>;
    userBlocked(data: { _id: string; isBlock: boolean }): Promise<void>;
    emailChanged(data: { _id: string; email: string }): Promise<void>;
}
