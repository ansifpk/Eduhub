
import { Consumer } from "kafkajs";
import { Topics ,UserProfileUpdatedEvent} from "@eduhublearning/common";
import { userModel } from "../../db/models/userModel";
import { BaseKafkaConsumer } from "../baseConsumer";
import { logger } from "../../../shared/logger";



export class UserProfileUpdatedConsumer extends BaseKafkaConsumer<UserProfileUpdatedEvent['data']>{
    
    topic: Topics.profileUpdated = Topics.profileUpdated;
    groupId: string = "auth-profile-updated-group";
   
    constructor(consumer:Consumer){
        super(consumer)
    }

    async onMessage(data: { _id: string; name: string}): Promise<void> {
       try {
         await userModel.findOneAndUpdate({_id:data._id},{$set:{name:data.name}},{new:true});
       } catch (error) {
        logger.error({ topic: this.topic, groupId: this.groupId, err: error }, "kafka message handling failed");
       }
    }
}