import { Producer } from "kafkajs";
import {
    EmailChangedPublisher,
    UserBlcokedPublisher,
    UserCreatedPublisher,
} from "@eduhublearning/common";
import {
    IEventPublisher,
    UserCreatedEventPayload,
} from "../../domain/interfaces/serviceInterfaces/IEventPublisher";
import kafkaWrapper from "./kafkaWrapper";

// Adapter: translates domain-level "announce X" calls into the concrete
// Kafka publishers shipped by @eduhublearning/common. Besides ApiServer's
// consumer wiring, this is the ONLY place that may touch kafkaWrapper —
// use cases and controllers see IEventPublisher instead.
export class KafkaEventPublisher implements IEventPublisher {
    async userCreated(data: UserCreatedEventPayload): Promise<void> {
        await new UserCreatedPublisher(kafkaWrapper.producer as Producer).produce(data);
    }
    async userBlocked(data: { _id: string; isBlock: boolean }): Promise<void> {
        await new UserBlcokedPublisher(kafkaWrapper.producer as Producer).produce(data);
    }
    async emailChanged(data: { _id: string; email: string }): Promise<void> {
        await new EmailChangedPublisher(kafkaWrapper.producer as Producer).produce(data);
    }
}
