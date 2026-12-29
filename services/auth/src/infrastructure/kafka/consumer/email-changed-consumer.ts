
import { Consumer } from "kafkajs";
import { Topics,EmailChangedEvent } from "@eduhublearning/common";
import { userModel } from "../../db/models/userModel";
import { BaseKafkaConsumer } from "../baseConsumer";
import { logger } from "../../../shared/logger";


export class EmailChangedConsumer extends BaseKafkaConsumer<EmailChangedEvent['data']>{
    
    topic: Topics.emailChanged = Topics.emailChanged;
    groupId: string = "email-changed-group";
   
    constructor(consumer:Consumer){
        super(consumer)
    }
    
    async onMessage(data: { _id: string; email: string; }): Promise<void> {
        try {
           await userModel.findByIdAndUpdate({_id:data._id},{$set:{email:data.email}},{new:true})
        } catch (error) {
            logger.error({ topic: this.topic, groupId: this.groupId, err: error }, "kafka message handling failed");
        }
    }
}