<template>
  <div class="page">
    <h2>失物招领</h2>
    <div class="card">
      <div class="row">
        <select class="select" v-model="type" @change="load"><option value="">全部类型</option><option value="lost">失物</option><option value="found">招领</option></select>
        <select class="select" v-model="status" @change="load"><option value="">全部状态</option><option value="open">待认领</option><option value="claimed">已认领</option></select>
      </div>
      <input class="input" v-model="keyword" placeholder="搜索标题或地点" @keyup.enter="load" />
      <button class="btn" style="width:100%" @click="load">搜索</button>
    </div>

    <div v-if="!detail" class="card" v-for="i in list" :key="i.id" @click="open(i)">
      <div class="row" style="justify-content:space-between"><b>{{ i.title }}</b><span class="tag">{{ i.type==='lost'?'失物':'招领' }} · {{ statusText(i.status) }}</span></div>
      <div class="muted" style="margin:6px 0">{{ i.category }} · {{ i.location }}</div>
      <img :src="i.image_url" alt="AI 生成素材" style="width:100%;max-height:150px;object-fit:cover;border-radius:8px;background:#eef2ff" />
      <div class="muted" style="margin-top:8px">联系方式：{{ i.contact }} · 点击查看详情</div>
    </div>

    <div v-if="detail" class="card">
      <button class="btn btn-ghost" @click="detail=null">‹ 返回列表</button>
      <h3 style="margin-top:12px">{{ detail.title }}</h3>
      <p class="muted">{{ detail.category }} · {{ detail.location }}</p>
      <img :src="detail.image_url" alt="AI 生成素材" style="width:100%;border-radius:8px;background:#eef2ff" />
      <p>{{ detail.description || '暂无描述' }}</p>
      <p>联系方式：<b>{{ detail.contact }}</b></p>
      <button v-if="detail.status==='open'" class="btn" style="width:100%" @click="claim">我要认领</button>
      <p v-else class="muted">该信息已认领或下架</p>
    </div>

    <div class="card">
      <h3>发布失物招领</h3>
      <select class="select" v-model="form.type"><option value="lost">失物</option><option value="found">招领</option></select>
      <input class="input" v-model="form.title" placeholder="标题" />
      <input class="input" v-model="form.category" placeholder="分类（证件/电子产品/书本/其他）" />
      <input class="input" v-model="form.location" placeholder="地点" />
      <input class="input" v-model="form.contact" placeholder="联系方式" />
      <textarea class="input" v-model="form.description" placeholder="描述" rows="2"></textarea>
      <button class="btn" style="width:100%" @click="create">发布</button>
    </div>
    <p v-if="msg" class="muted" style="text-align:center">{{ msg }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api/request';
const list = ref([]); const detail = ref(null); const msg = ref('');
const type = ref(''); const status = ref(''); const keyword = ref('');
const form = ref({ type:'lost', title:'', category:'', location:'', contact:'', description:'' });
const statusText = s => ({open:'待认领',claimed:'已认领',closed:'已下架'}[s]||s);
async function load() { try { list.value = (await api.lostList({ type:type.value, status:status.value, keyword:keyword.value, limit:20 })).list; } catch(e) { msg.value=e.message; } }
async function open(i) { try { detail.value = await api.lostDetail(i.id); } catch(e) { msg.value=e.message; } }
async function claim() { try { await api.lostClaim(detail.value.id); msg.value='认领成功'; await load(); detail.value=null; } catch(e) { msg.value=e.message; } }
async function create() {
  try {
    await api.lostCreate({ ...form.value, image_url:'/assets/lost-card.webp' });
    msg.value='发布成功'; form.value={ type:'lost', title:'', category:'', location:'', contact:'', description:'' }; await load();
  } catch(e) { msg.value=e.message; }
}
onMounted(() => load());
</script>
