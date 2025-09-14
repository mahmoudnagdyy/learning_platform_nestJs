import { Injectable } from "@nestjs/common";




@Injectable()
export class DBMethods {
  constructor() {}

  async addUser(model: any, data: object) {
    const user = new model(data);
    const saveUser = await user.save();
    return saveUser;
  }

  async createDocument(model: any, data: object) {
    const document = await model.create(data);
    return document;
  }

  async findDocument(model: any, condition: any) {
    const document = await model.findOne(condition);
    return document;
  }

  async findAllDocuments(model: any, condition: any) {
    const documents = await model.find(condition)
    return documents;
  }

  async paginationDocuments(model: any, condition: any, pageNo: number){
    const skip = ((pageNo || 1) - 1) * +process.env.LIMIT!;
    const documents = await model.find(condition).skip(skip).limit(+process.env.LIMIT!)
    return documents
  }

  async updataDocument(model: any, condition: any, data: any) {
    const document = await model.findOneAndUpdate(condition, data, {
      new: true,
    });
    return document;
  }

  async deleteDocument(model: any, condition: any) {
    const document = await model.findByIdAndDelete(condition);
    return document;
  }

  async deleteAllDocuments(model: any, condition: any) {
    const documents = await model.deleteMany(condition);
    console.log(documents);

    return documents.deletedCount ? 'done' : 'failed';
  }
}