import Test from "../../models/itcenter/test";

export class TestService {
  static async getAll() {
    return await Test.findAll({ limit: 10 });
  }

  static async create(data: { name: string }) {
    return await Test.create(data);
  }

  static async getOne(id: number) {
    return await Test.findByPk(id);
  }

  static async update(id: number, data: { name: string }) {
    const test = await Test.findByPk(id);
    if (!test) {
      throw new Error("test not found");
    }
    return await test.update(data);
  }

  static async delete(id: number) {
    const test = await Test.findByPk(id);
    if (!test) {
      throw new Error("test not found");
    }
    return await test.destroy();
  }
}
