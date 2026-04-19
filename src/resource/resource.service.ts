import { Injectable } from '@nestjs/common';
import { CreateResourceDto } from './dto/create-resource.dto';
import { UpdateResourceDto } from './dto/update-resource.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Resource } from './entities';
import { Repository } from 'typeorm';

@Injectable()
export class ResourceService {
  constructor(
    @InjectRepository(Resource)
    private resourceRepository: Repository<Resource>,
  ) {}

  async create(createResourceDto: CreateResourceDto) {
    const finded = await this.resourceRepository.findOneBy({ id: 4 });
    console.log(finded);
    // const merged = this.resourceRepository.merge(
    //   this.resourceRepository.create({
    //     id: 1,
    //     name: 'Test Resource',
    //     description: undefined,
    //   }),
    //   this.resourceRepository.create(createResourceDto),
    // );
    // console.log(merged.description === createResourceDto.description); // true
    // const resource = this.resourceRepository.create(createResourceDto);
    // return this.resourceRepository.save(resource);
  }

  findAll() {
    return this.resourceRepository.find();
  }

  findOne(id: number) {
    return this.resourceRepository.findOneBy({ id });
  }

  update(id: number, updateResourceDto: UpdateResourceDto) {
    return this.resourceRepository.update({ id }, updateResourceDto);
  }

  remove(id: number) {
    return this.resourceRepository.delete({ id });
  }
}
