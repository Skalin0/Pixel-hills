export interface LabTool {
  id: string
  name: string
  nameRw: string
  use: string
  useRw: string
}

export const labTools: LabTool[] = [
  {
    id: 'beaker',
    name: 'Beaker',
    nameRw: 'Igikombe',
    use: 'Holds, mixes, and heats a liquid. The marks on the side are only a rough guide, so do not use it when the volume must be exact.',
    useRw: 'Gifata, kivanga, kandi gishobora gushyushywa amazi. Ibimenyetso ku ruhande ni igenekerezo, ntukigire icyo gupima ingano nyayo.',
  },
  {
    id: 'flask',
    name: 'Conical flask',
    nameRw: 'Icupa rifite umunwa muto',
    use: 'Holds a liquid you need to swirl, as in a titration. The narrow neck keeps the liquid from splashing out.',
    useRw: 'Gifata amazi ukeneye kuvanga mu buryo buzungu, nk’ubwo gupima aside. Umunwa muto utuma amazi adatemba.',
  },
  {
    id: 'testTube',
    name: 'Test tube',
    nameRw: 'Akazu k’ikizamini',
    use: 'Holds a small sample while you heat it or watch a reaction. Point the mouth away from people.',
    useRw: 'Gafata ingano nto uko ushyushya cyangwa ureba imvange. Umunwa ukawuhindurira kure y’abantu.',
  },
  {
    id: 'rack',
    name: 'Test-tube rack',
    nameRw: 'Ikibaho cy’udusanduku',
    use: 'Keeps test tubes standing up so they do not roll or spill.',
    useRw: 'Gituma udusanduku duhagarara kugira ngo tudakubitana cyangwa dutemba.',
  },
  {
    id: 'bunsen',
    name: 'Bunsen burner',
    nameRw: 'Itara rya Bunsen',
    use: 'Gives a controlled gas flame for heating. A blue flame is hotter and cleaner than a yellow one.',
    useRw: 'Ritanga umuriro wa gaze ugerwaho. Umuriro w’ubururu urushye kandi urusukuye uw’umuhondo.',
  },
  {
    id: 'tripod',
    name: 'Tripod and gauze',
    nameRw: 'Inkingi eshatu n’akayunguruzo',
    use: 'Holds a beaker or basin above the flame. The gauze spreads the heat so the glass is less likely to crack.',
    useRw: 'Ifata igikombe cyangwa isahani hejuru y’umuriro. Akayunguruzo kagabanya ubushyuhe kugira ngo icupa ritameneka.',
  },
  {
    id: 'cylinder',
    name: 'Measuring cylinder',
    nameRw: 'Icyo gupima ingano',
    use: 'Measures a volume of liquid. Read the bottom of the curved surface, with your eye level with it.',
    useRw: 'Kipima ingano y’amazi. Soma hepfo y’urukingo, ijisho ryawe ri ku rwego rumwe na rwo.',
  },
  {
    id: 'burette',
    name: 'Burette',
    nameRw: 'Birete',
    use: 'Delivers a liquid one drop at a time and measures how much you added. This is the tool used to add the solution in a titration.',
    useRw: 'Itanga amazi itone ku tone, ikapima ingano wongeyeho. Ni yo ikoreshwa mu gupima aside.',
  },
  {
    id: 'pipette',
    name: 'Pipette',
    nameRw: 'Pipete',
    use: 'Moves a small, set volume of liquid from one container to another. Do not pipette by mouth.',
    useRw: 'Imura ingano nto yagenwe y’amazi kuva mu gikoresho ujya mu ikindi. Ntuyikore umunwa.',
  },
  {
    id: 'funnel',
    name: 'Funnel and filter paper',
    nameRw: 'Inyundo n’urupapuro rwo kuyungurura',
    use: 'The funnel guides a liquid into a narrow neck. With filter paper, it separates a solid from a liquid.',
    useRw: 'Inyundo yobora amazi ajya mu munwa muto. Hamwe n’urupapuro, itandukanya ikigumu n’amazi.',
  },
  {
    id: 'basin',
    name: 'Evaporating basin',
    nameRw: 'Isahani yo kumiza',
    use: 'Heats a solution so the water leaves and the dissolved solid stays behind.',
    useRw: 'Ishyuha isuzumabumenyi kugira ngo amazi agende, ikigumu cyasenzemo kikaguma.',
  },
  {
    id: 'spatula',
    name: 'Spatula',
    nameRw: 'Akayiko',
    use: 'Picks up a small amount of a solid powder. Use a clean one for each substance.',
    useRw: 'Katora ingano nto y’ifu y’ikigumu. Koresha aka sukuye kuri buri kintu.',
  },
  {
    id: 'balance',
    name: 'Balance',
    nameRw: 'Imizani',
    use: 'Measures mass. Zero it with the empty container first, then add the substance.',
    useRw: 'Ipima uburemere. Banza uyishyire kuri zeru n’igikoresho kirimo ubusa, hanyuma wongere ikintu.',
  },
  {
    id: 'goggles',
    name: 'Safety goggles',
    nameRw: 'Amadarubindi yo kwirinda',
    use: 'Protect your eyes from splashes and broken glass. Wear them before you start the practical, not after something spills.',
    useRw: 'Arinda amaso amatemba n’icupa ryamenetse. Ayambare mbere yo gutangira, si nyuma y’uko ikintu gitemba.',
  },
  {
    id: 'thermometer',
    name: 'Thermometer',
    nameRw: 'Igipimo cy’ubushyuhe',
    use: 'Measures temperature. It is not a stirring rod. Keep it off the bottom of a beaker that is being heated.',
    useRw: 'Kipima ubushyuhe. Si inkoni yo kuvanga. Ntukishyire hasi y’igikombe kirimo gushyushywa.',
  },
]
