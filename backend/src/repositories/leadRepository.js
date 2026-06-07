import fs from 'fs';
import path from 'path';
import Lead from '../models/leadModel.js';

// Base helper for JSON repository
const JSON_FILE_DIR = path.resolve('data');
const JSON_FILE_PATH = path.join(JSON_FILE_DIR, 'leads.json');

// Ensure directories and fallback files exist
const initJsonDb = () => {
  if (!fs.existsSync(JSON_FILE_DIR)) {
    fs.mkdirSync(JSON_FILE_DIR, { recursive: true });
  }
  if (!fs.existsSync(JSON_FILE_PATH)) {
    fs.writeFileSync(JSON_FILE_PATH, JSON.stringify([], null, 2));
  }
};


class JsonLeadRepository {
  constructor() {
    initJsonDb();
  }

  async _readData() {
    try {
      const data = await fs.promises.readFile(JSON_FILE_PATH, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  async _writeData(data) {
    try {
      await fs.promises.writeFile(JSON_FILE_PATH, JSON.stringify(data, null, 2));
    } catch (error) {
      throw new Error('Failed to persist lead data to disk.');
    }
  }

  async create(leadData) {
    const data = await this._readData();

    const duplicate = data.find(
      lead => lead.email.toLowerCase() === leadData.email.toLowerCase()
    );

    if (duplicate) {
      const error = new Error('A lead with this email already exists.');
      error.code = 11000;
      error.keyValue = { email: leadData.email };
      throw error;
    }

    const now = new Date().toISOString();

    const newLead = {
      _id: Math.random().toString(36).substr(2, 9),
      ...leadData,
      notes: leadData.notes || '',
      status: leadData.status || 'New',
      createdAt: now,
      updatedAt: now
    };

    data.push(newLead);
    await this._writeData(data);
    return newLead;
  }

  async findAll(options = {}) {
    const {
      search = '',
      status = '',
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10,
      startDate = '',
      endDate = '',
      userId = ''
    } = options;

    let leads = await this._readData();

    if (userId) {
      leads = leads.filter(lead => lead.createdBy === userId);
    }

    if (startDate) {
      const start = new Date(startDate).getTime();
      leads = leads.filter(
        lead => new Date(lead.createdAt).getTime() >= start
      );
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      leads = leads.filter(
        lead => new Date(lead.createdAt).getTime() <= end.getTime()
      );
    }

    if (search) {
      const query = search.toLowerCase().trim();
      leads = leads.filter(
        lead =>
          (lead.name && lead.name.toLowerCase().includes(query)) ||
          (lead.email && lead.email.toLowerCase().includes(query)) ||
          (lead.company && lead.company.toLowerCase().includes(query))
      );
    }

    if (status) {
      leads = leads.filter(lead => lead.status === status);
    }

    leads.sort((a, b) => {
      let valA = a[sortBy] || '';
      let valB = b[sortBy] || '';

      if (sortBy === 'createdAt') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      if (valA < valB) return order === 'asc' ? -1 : 1;
      if (valA > valB) return order === 'asc' ? 1 : -1;
      return 0;
    });

    const totalLeads = leads.length;
    const startIndex = (page - 1) * limit;

    return {
      leads: leads.slice(startIndex, startIndex + limit),
      totalLeads,
      totalPages: Math.ceil(totalLeads / limit),
      currentPage: Number(page),
      limit: Number(limit)
    };
  }

  async findById(id, userId) {
    const leads = await this._readData();

    const lead = leads.find(
      l => l._id === id && l.createdBy === userId
    );

    if (!lead) {
      const error = new Error('Lead not found');
      error.name = 'CastError';
      error.path = 'id';
      throw error;
    }

    return lead;
  }

  async update(id, updateData, userId) {
    const leads = await this._readData();

    const index = leads.findIndex(
      l => l._id === id && l.createdBy === userId
    );

    if (index === -1) {
      const error = new Error('Lead not found');
      error.name = 'CastError';
      error.path = 'id';
      throw error;
    }

    if (updateData.email) {
      const duplicate = leads.find(
        l =>
          l._id !== id &&
          l.email.toLowerCase() === updateData.email.toLowerCase()
      );

      if (duplicate) {
        const error = new Error('A lead with this email already exists.');
        error.code = 11000;
        error.keyValue = { email: updateData.email };
        throw error;
      }
    }

    const updatedLead = {
      ...leads[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    leads[index] = updatedLead;
    await this._writeData(leads);
    return updatedLead;
  }

  async delete(id, userId) {
    const leads = await this._readData();

    const index = leads.findIndex(
      l => l._id === id && l.createdBy === userId
    );

    if (index === -1) {
      const error = new Error('Lead not found');
      error.name = 'CastError';
      error.path = 'id';
      throw error;
    }

    const deletedLead = leads[index];
    const filtered = leads.filter(l => l._id !== id);

    await this._writeData(filtered);
    return deletedLead;
  }

  async getStats(userId) {
    let leads = await this._readData();

    if (userId) {
      leads = leads.filter(lead => lead.createdBy === userId);
    }

    const statusCounts = {
      New: 0,
      Contacted: 0,
      Qualified: 0,
      Converted: 0,
      Lost: 0
    };

    leads.forEach(lead => {
      if (statusCounts[lead.status] !== undefined) {
        statusCounts[lead.status]++;
      }
    });

    const totalLeads = leads.length;
    const conversionRate =
      totalLeads > 0
        ? ((statusCounts.Converted / totalLeads) * 100).toFixed(1)
        : '0.0';

    const recentActivity = leads
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5);

    return {
      totalLeads,
      statusCounts,
      conversionRate: Number(conversionRate),
      recentActivity
    };
  }

  async migrateLegacyLeads(ownerId) {
    const leads = await this._readData();

    const updated = leads.map(lead =>
      !lead.createdBy ? { ...lead, createdBy: ownerId } : lead
    );

    await this._writeData(updated);
  }
}


class MongoLeadRepository {
  async create(leadData) {
    const lead = new Lead(leadData);
    return await lead.save();
  }

  async findAll(options = {}) {
    const {
      search = '',
      status = '',
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10,
      startDate = '',
      endDate = '',
      userId = ''
    } = options;

    const query = {};

    if (userId) query.createdBy = userId;

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [
        { name: regex },
        { email: regex },
        { company: regex }
      ];
    }

    if (status) query.status = status;

    const skip = (page - 1) * limit;
    const sortOrder = order === 'asc' ? 1 : -1;

    const [leads, totalLeads] = await Promise.all([
      Lead.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(Number(limit)),
      Lead.countDocuments(query)
    ]);

    return {
      leads,
      totalLeads,
      totalPages: Math.ceil(totalLeads / limit),
      currentPage: Number(page),
      limit: Number(limit)
    };
  }

  async findById(id, userId) {
    const lead = await Lead.findOne({ _id: id, createdBy: userId });
    if (!lead) throw new Error('Lead not found');
    return lead;
  }

  async update(id, updateData, userId) {
    const lead = await Lead.findOneAndUpdate(
      { _id: id, createdBy: userId },
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!lead) throw new Error('Lead not found');
    return lead;
  }

  async delete(id, userId) {
    const lead = await Lead.findOneAndDelete({
      _id: id,
      createdBy: userId
    });

    if (!lead) throw new Error('Lead not found');
    return lead;
  }

  async getStats(userId) {
    const query = userId ? { createdBy: userId } : {};

    const [totalLeads, statusAgg, recent] = await Promise.all([
      Lead.countDocuments(query),
      Lead.aggregate([
        { $match: query },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Lead.find(query).sort({ createdAt: -1 }).limit(5)
    ]);

    const statusCounts = {
      New: 0,
      Contacted: 0,
      Qualified: 0,
      Converted: 0,
      Lost: 0
    };

    statusAgg.forEach(s => {
      if (statusCounts[s._id] !== undefined) {
        statusCounts[s._id] = s.count;
      }
    });

    const conversionRate =
      totalLeads > 0
        ? ((statusCounts.Converted / totalLeads) * 100).toFixed(1)
        : '0.0';

    return {
      totalLeads,
      statusCounts,
      conversionRate: Number(conversionRate),
      recentActivity: recent
    };
  }

  async migrateLegacyLeads(ownerId) {
    await Lead.updateMany(
      { $or: [{ createdBy: { $exists: false } }, { createdBy: null }] },
      { createdBy: ownerId }
    );
  }
}


let leadRepository;

export const initializeRepository = async (mongoUri) => {
  if (mongoUri) {
    leadRepository = new MongoLeadRepository();
    return true;
  }

  leadRepository = new JsonLeadRepository();
  return false;
};

export const getRepository = () => {
  if (!leadRepository) {
    leadRepository = new JsonLeadRepository();
  }
  return leadRepository;
};

export default getRepository;