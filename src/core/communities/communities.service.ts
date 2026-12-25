import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MembershipsService } from '../memberships/memberships.service';
import { UsersService } from '../users/users.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { Community, CommunityDocument } from './schemas/community.schema';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name)
    private readonly communityModel: Model<CommunityDocument>,
    private readonly membershipsService: MembershipsService,
    private readonly usersService: UsersService,
  ) {}

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  async create(dto: CreateCommunityDto): Promise<CommunityDocument> {
    await this.usersService.findOne(dto.userId);

    const slug = this.generateSlug(dto.name);
    const createdCommunity = await this.communityModel.create({
      name: dto.name,
      slug,
      description: dto.description,
      type: dto.type,
    });

    await this.membershipsService.addMember(
      createdCommunity._id.toString(),
      dto.userId,
      'admin',
    );

    return createdCommunity;
  }

  async findAll(search?: string): Promise<CommunityDocument[]> {
    if (!search || search.trim() === '') {
      return this.communityModel.find().exec();
    }

    return this.communityModel
      .find({ $text: { $search: search.trim() } })
      .exec();
  }

  async findOne(id: string): Promise<CommunityDocument> {
    const community = await this.communityModel.findById(id).exec();
    if (!community) {
      throw new NotFoundException(`Community with ID "${id}" not found`);
    }
    return community;
  }

  async addMember(communityId: string, userId: string) {
    await this.findOne(communityId);
    await this.usersService.findOne(userId);

    return this.membershipsService.addMember(communityId, userId, 'member');
  }
}
