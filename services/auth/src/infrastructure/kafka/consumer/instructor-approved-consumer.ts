
import { Consumer } from "kafkajs";
import { Topics,InstructorAprovedEvent } from "@eduhublearning/common";
import { userModel } from "../../db/models/userModel";
import { BaseKafkaConsumer } from "../baseConsumer";
import { logger } from "../../../shared/logger";



export class InstructorAprovedConsumer extends BaseKafkaConsumer<InstructorAprovedEvent['data']>{
    topic: Topics.instructorAproved = Topics.instructorAproved;
    groupId: string = "auth-instructor-aproved-group";
   
    constructor(consumer:Consumer){
        super(consumer)
    }
    async onMessage(data: { _id: string;isInstructor: boolean; }): Promise<void> {
        try {
            // console.log('Consumer received message user from user service :', data);
 
            // Adding userDta to db in course Service
            await userModel.findOneAndUpdate({_id:data._id},{$set:{isInstructor:data.isInstructor}},{new:true});
          
            
        } catch (error) {
            logger.error({ topic: this.topic, groupId: this.groupId, err: error }, "kafka message handling failed");
            throw error;
        }
    }
}